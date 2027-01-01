"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export async function getFriends() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Unauthorized");
  }

  const friendships = await prisma.friendship.findMany({
    where: {
      OR: [{ senderId: session.user.id }, { receiverId: session.user.id }],
      status: "ACCEPTED",
    },
    include: {
      sender: {
        select: {
          id: true,
          name: true,
          image: true,
          status: true,
        },
      },
      receiver: {
        select: {
          id: true,
          name: true,
          image: true,
          status: true,
        },
      },
    },
  });

  return friendships.map((friendship) => {
    const friend =
      friendship.senderId === session.user?.id
        ? friendship.receiver
        : friendship.sender;
    return {
      id: friend.id,
      name: friend.name,
      image: friend.image,
      status: friend.status || "OFFLINE",
    };
  });
}

export async function getPendingFriendRequests() {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error("Unauthorized");
  }

  const requests = await prisma.friendship.findMany({
    where: {
      receiverId: userId,
      status: "PENDING",
    },
    include: {
      sender: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  return requests.map((req) => ({
    id: req.sender.id,
    name: req.sender.name,
    image: req.sender.image,
  }));
}

export async function handleFriendRequest(
  action: string,
  targetUserId: string
) {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    throw new Error("Unauthorized");
  }

  if (!targetUserId || typeof targetUserId !== "string") {
    throw new Error("Invalid target user");
  }

  if (targetUserId === userId) {
    throw new Error("Cannot add or remove yourself as a friend");
  }

  const existingFriendship = await prisma.friendship.findFirst({
    where: {
      OR: [
        {
          senderId: userId,
          receiverId: targetUserId,
        },
        {
          senderId: targetUserId,
          receiverId: userId,
        },
      ],
    },
  });

  switch (action) {
    case "add-friend": {
      if (existingFriendship) {
        if (existingFriendship.status === "ACCEPTED") {
          throw new Error("Already friends");
        }
        if (existingFriendship.status === "PENDING") {
          throw new Error("Friend request already pending");
        }
        await prisma.friendship.update({
          where: { id: existingFriendship.id },
          data: {
            senderId: userId,
            receiverId: targetUserId,
            status: "PENDING",
          },
        });
        break;
      }

      const targetUser = await prisma.user.findUnique({
        where: { id: targetUserId },
        select: { id: true },
      });
      if (!targetUser) {
        throw new Error("User not found");
      }

      await prisma.friendship.create({
        data: {
          senderId: userId,
          receiverId: targetUserId,
          status: "PENDING",
        },
      });
      break;
    }

    case "accept-friend": {
      if (
        !existingFriendship ||
        existingFriendship.status !== "PENDING" ||
        existingFriendship.receiverId !== userId
      ) {
        throw new Error("No incoming friend request found");
      }
      await prisma.friendship.update({
        where: { id: existingFriendship.id },
        data: { status: "ACCEPTED" },
      });
      break;
    }

    case "decline-friend": {
      if (
        !existingFriendship ||
        existingFriendship.status !== "PENDING" ||
        existingFriendship.receiverId !== userId
      ) {
        throw new Error("No incoming friend request found");
      }
      await prisma.friendship.delete({
        where: { id: existingFriendship.id },
      });
      break;
    }

    case "cancel-request": {
      if (
        !existingFriendship ||
        existingFriendship.status !== "PENDING" ||
        existingFriendship.senderId !== userId
      ) {
        throw new Error("No outgoing friend request found");
      }
      await prisma.friendship.delete({
        where: { id: existingFriendship.id },
      });
      break;
    }

    case "remove-friend":
      if (!existingFriendship || existingFriendship.status !== "ACCEPTED") {
        throw new Error("Friendship does not exist");
      }
      await prisma.friendship.delete({
        where: { id: existingFriendship.id },
      });
      break;

    default:
      throw new Error("Invalid action");
  }

  revalidatePath("/profile/[userId]", "page");
  revalidatePath("/");
}
