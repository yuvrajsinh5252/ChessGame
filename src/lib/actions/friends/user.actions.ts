"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

const MAX_SEARCH_RESULTS = 20;

export async function searchUsers(query: string) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const trimmed = typeof query === "string" ? query.trim() : "";
  if (trimmed.length < 2 || trimmed.length > 100) {
    throw new Error("Query must be between 2 and 100 characters");
  }

  const users = await prisma.user.findMany({
    where: {
      name: { contains: trimmed, mode: "insensitive" },
      NOT: {
        id: session.user.id,
      },
    },
    take: MAX_SEARCH_RESULTS,
    select: {
      id: true,
      name: true,
      image: true,
      sentFriendships: {
        where: {
          receiverId: session.user.id,
        },
        select: {
          status: true,
        },
      },
      receivedFriendships: {
        where: {
          senderId: session.user.id,
        },
        select: {
          status: true,
        },
      },
    },
  });

  return users.map((user) => {
    const outgoing = user.receivedFriendships[0];
    const incoming = user.sentFriendships[0];
    return {
      id: user.id,
      name: user.name,
      image: user.image,
      friendshipStatus: outgoing?.status || incoming?.status || null,
      friendshipDirection: outgoing
        ? ("outgoing" as const)
        : incoming
        ? ("incoming" as const)
        : null,
    };
  });
}

export async function getUser(id: string) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  if (!id || typeof id !== "string") {
    return null;
  }

  const user = await prisma.user.findUnique({
    where: {
      id,
    },
    select: {
      name: true,
      image: true,
    },
  });

  return user;
}
