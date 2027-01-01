"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function CheckGame() {
  const session = await auth();
  const playerId = session?.user?.id;
  if (!playerId) {
    throw new Error("Unauthorized");
  }

  const game = await prisma.game.findFirst({
    where: {
      players: {
        some: {
          id: playerId,
        },
      },
    },
    include: {
      players: true,
    },
  });

  return game;
}
