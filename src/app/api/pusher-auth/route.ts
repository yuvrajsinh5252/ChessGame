import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";

const SOCKET_ID_RE = /^\d+\.\d+$/;
const CHANNEL_NAME_RE = /^[A-Za-z0-9_\-=@,.;]+$/;
const MAX_CHANNEL_LENGTH = 200;

export async function POST(req: Request) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const rawBody = await req.text();
  const params = new URLSearchParams(rawBody);
  const socketId = params.get("socket_id");
  const channelName = params.get("channel_name");

  if (
    !socketId ||
    !channelName ||
    !SOCKET_ID_RE.test(socketId) ||
    channelName.length > MAX_CHANNEL_LENGTH ||
    !CHANNEL_NAME_RE.test(channelName)
  ) {
    return new Response("Bad Request", { status: 400 });
  }

  if (channelName.startsWith("private-user-")) {
    const targetUserId = channelName.slice("private-user-".length);
    if (targetUserId !== userId) {
      return new Response("Forbidden", { status: 403 });
    }
    const authResponse = pusherServer.authorizeChannel(socketId, channelName);
    return Response.json(authResponse);
  }

  if (
    channelName.startsWith("private-room-") ||
    channelName.startsWith("private-chat-")
  ) {
    const prefix = channelName.startsWith("private-room-")
      ? "private-room-"
      : "private-chat-";
    const roomId = channelName.slice(prefix.length);
    if (!roomId) {
      return new Response("Bad Request", { status: 400 });
    }
    const participant = await prisma.player.findFirst({
      where: {
        gameId: roomId,
        id: userId,
      },
      select: { id: true },
    });
    if (!participant) {
      return new Response("Forbidden", { status: 403 });
    }
    const authResponse = pusherServer.authorizeChannel(socketId, channelName);
    return Response.json(authResponse);
  }

  if (channelName.startsWith("presence-")) {
    const presenceData = {
      user_id: userId,
      user_info: {
        name: (session.user?.name || "Player").slice(0, 100),
      },
    };
    const authResponse = pusherServer.authorizeChannel(
      socketId,
      channelName,
      presenceData
    );
    return Response.json(authResponse);
  }

  return new Response("Forbidden", { status: 403 });
}
