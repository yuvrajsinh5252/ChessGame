"use server";

import { auth } from "@/auth";
import { createGame } from "@/lib/game-db";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";
import { redis } from "@/lib/redis";

const QUEUE_KEY = "matchmaking_queue";

export async function joinQueue() {
  const session = await auth();
  const queueId = session?.user?.id;
  if (!queueId) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    const existingPlayer = await prisma.player.findUnique({
      where: { id: queueId },
      select: { id: true },
    });
    if (existingPlayer) {
      return { success: false, error: "Already in a game" };
    }

    const existing = await redis.zscore(QUEUE_KEY, queueId);
    if (existing !== null) {
      return { success: false, error: "Already in queue" };
    }

    await redis.zadd(QUEUE_KEY, {
      score: Date.now(),
      member: queueId,
    });

    const queueMembers = await redis.zrange(QUEUE_KEY, 0, -1);
    const availableOpponents = queueMembers
      .map(String)
      .filter((id) => id !== queueId);

    if (availableOpponents.length > 0) {
      const opponent =
        availableOpponents[
          Math.floor(Math.random() * availableOpponents.length)
        ];

      // Atomically claim the opponent first so two players cannot match the same opponent
      const removedOpponent = await redis.zrem(QUEUE_KEY, opponent);
      if (removedOpponent === 1) {
        await redis.zrem(QUEUE_KEY, queueId);

        let game;
        try {
          game = await createGame(queueId, opponent);
        } catch (error) {
          console.error("Failed to create matched game:", error);
          // Re-queue opponent so a failed match does not silently drop them
          await redis.zadd(QUEUE_KEY, { score: Date.now(), member: opponent });
          return { success: false, error: "Failed to create game" };
        }

        await pusherServer.trigger(
          [`private-user-${queueId}`, `private-user-${opponent}`],
          "match-found",
          {
            player1: queueId,
            player2: opponent,
            roomId: game.roomId,
          }
        );

        return { success: true, matched: true };
      }
    }

    return { success: true, matched: false };
  } catch (error) {
    console.error("Failed to join queue:", error);
    await redis.zrem(QUEUE_KEY, queueId);
    return { success: false, error: "Failed to join queue" };
  }
}
