"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function leaveQueue() {
  const session = await auth();
  const queueId = session?.user?.id;
  if (!queueId) {
    return { success: false, error: "Unauthorized" };
  }

  try {
    await prisma.matchmakingQueue.deleteMany({
      where: { userId: queueId },
    });
    return { success: true };
  } catch (error) {
    console.error("Failed to leave queue:", error);
    return { success: false, error: "Failed to leave queue" };
  }
}
