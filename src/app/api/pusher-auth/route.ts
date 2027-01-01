import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";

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

  if (!socketId || !channelName) {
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

  if (channelName === "private-queue") {
    const authResponse = pusherServer.authorizeChannel(socketId, channelName);
    return Response.json(authResponse);
  }

  if (channelName.startsWith("presence-")) {
    const presenceData = {
      user_id: userId,
      user_info: {
        name: session.user?.name || "Player",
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
