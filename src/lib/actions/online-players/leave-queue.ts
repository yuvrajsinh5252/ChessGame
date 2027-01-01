"use server";

import { auth } from "@/auth";
import { redis } from "@/lib/redis";

const QUEUE_KEY = "matchmaking_queue";

export async function leaveQueue() {
  const session = await auth();
  const queueId = session?.user?.id;
  if (!queueId) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    await redis.zrem(QUEUE_KEY, queueId);
    return { success: true };
  } catch (error) {
    console.error("Failed to leave queue:", error);
    return { success: false, error: "Failed to leave queue" };
  }
}
