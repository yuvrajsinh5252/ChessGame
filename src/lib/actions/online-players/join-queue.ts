"use server";

import { auth } from "@/auth";
import { createGame } from "@/lib/game-db";
import { prisma } from "@/lib/prisma";
import { pusherServer } from "@/lib/pusher-server";

const STALE_QUEUE_MS = 5 * 60 * 1000;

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

    const cutoff = new Date(Date.now() - STALE_QUEUE_MS);

    const claimResult = await prisma.$transaction(async (tx) => {
      // Remove stale queue entries left by abandoned tabs
      await tx.matchmakingQueue.deleteMany({
        where: { joinedAt: { lt: cutoff } },
      });

      const alreadyQueued = await tx.matchmakingQueue.findUnique({
        where: { userId: queueId },
        select: { userId: true },
      });
      if (alreadyQueued) {
        return { status: "already-queued" as const };
      }

      // Find the longest-waiting opponent
      const candidate = await tx.matchmakingQueue.findFirst({
        where: { userId: { not: queueId } },
        orderBy: { joinedAt: "asc" },
      });

      if (candidate) {
        // Atomically claim the opponent so two callers cannot match the same user
        const claimed = await tx.matchmakingQueue.deleteMany({
          where: { userId: candidate.userId },
        });
        if (claimed.count === 1) {
          return {
            status: "matched" as const,
            opponentId: candidate.userId,
          };
        }
      }

      // Otherwise wait in the queue
      await tx.matchmakingQueue.create({
        data: { userId: queueId },
      });
      return { status: "queued" as const };
    });

    if (claimResult.status === "already-queued") {
      return { success: false, error: "Already in queue" };
    }

    if (claimResult.status === "queued") {
      return { success: true, matched: false };
    }

    const opponent = claimResult.opponentId;
    let game;
    try {
      game = await createGame(queueId, opponent);
    } catch (error) {
      console.error("Failed to create matched game:", error);
      // Re-queue opponent so a failed match does not silently drop them
      await prisma.matchmakingQueue.upsert({
        where: { userId: opponent },
        update: { joinedAt: new Date() },
        create: { userId: opponent },
      });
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
  } catch (error) {
    console.error("Failed to join queue:", error);
    await prisma.matchmakingQueue
      .deleteMany({ where: { userId: queueId } })
      .catch(() => {});
    return { success: false, error: "Failed to join queue" };
  }
}
