"use client";

import { OnlineBoard } from "@/Components/online-mode/onlineboard";
import MaxWidthWrapper from "@/Components/common/MaxWidthWrapper";
import { Black } from "@/Components/online-mode/black";
import { White } from "@/Components/online-mode/white";
import { Suspense, useEffect, useState } from "react";
import {
  getOpponentPlayerName,
  getPlayerColor,
} from "@/lib/actions/game/helper";
import { Loader2 } from "lucide-react";
import { Winner } from "@/Components/online-mode/winner";
import { Promote } from "@/Components/online-mode/promote";
import { GameControl } from "@/Components/online-mode/gameControl";
import { DrawRequest } from "@/Components/online-mode/drawRequest";
import ChatSidebar from "@/Components/online-mode/chat/chatBar";
import { useRoomChat } from "@/Components/online-mode/chat/useRoomChat";
import { useSession } from "next-auth/react";

interface PageProps {
  params: Promise<{
    roomId: string;
  }>;
}

function PageContent({ params }: PageProps) {
  const [color, setColor] = useState<"white" | "black" | null>(null);
  const [roomId, setRoomId] = useState<string | null>(null);
  const [opponentName, setOpponentName] = useState<string | null>(null);

  const { data: session, status } = useSession();
  const playerId = session?.user?.id;
  const playerName = session?.user?.name;

  useRoomChat(roomId, playerId);

  useEffect(() => {
    async function fetchRoomId() {
      const { roomId } = await params;
      setRoomId(roomId);
    }
    fetchRoomId();
  }, [params]);

  useEffect(() => {
    if (!playerId || !roomId) return;

    const fetchPlayerColor = async () => {
      const playerColor = await getPlayerColor(roomId);
      setColor(playerColor);
    };

    const fetchOpponentPlayerName = async () => {
      const opponentPlayerName = await getOpponentPlayerName(roomId);
      setOpponentName(opponentPlayerName);
    };

    fetchPlayerColor();
    fetchOpponentPlayerName();
  }, [playerId, roomId]);

  if (status === "loading") return null;

  if (!color || !playerId || !roomId || !playerName) {
    return (
      <main className="min-h-svh pt-[76px] flex flex-col items-center justify-center gap-3">
        <Loader2 className="h-6 w-6 animate-spin text-brand" strokeWidth={2} />
        <p className="text-sm text-ink-2">Connecting to match room...</p>
      </main>
    );
  }

  return (
    <main className="min-h-svh lg:h-svh pt-[76px] flex items-center justify-center lg:overflow-hidden">
      <MaxWidthWrapper className="py-4">
        <Promote playerColor={color} roomId={roomId} />
        <Winner />
        <DrawRequest roomId={roomId} playerId={playerId} />

        <div className="mx-auto grid w-fit grid-cols-1 lg:grid-cols-[minmax(0,1fr)_320px] items-stretch gap-x-6 gap-y-3">
          {/* Board column (top player bar + board + bottom player bar) */}
          <div className="flex flex-col items-center gap-3 w-[min(calc(100vw-2.5rem),calc(100svh-19.5rem))] max-w-[560px]">
            {color === "white" ? (
              <>
                <Black playerName={opponentName || "Opponent"} />
                <OnlineBoard roomId={roomId} playerId={playerId} />
                <White playerName={playerName} />
              </>
            ) : (
              <>
                <White playerName={opponentName || "Opponent"} />
                <OnlineBoard roomId={roomId} playerId={playerId} />
                <Black playerName={playerName} />
              </>
            )}
          </div>

          {/* Desktop chat matched exactly to top-bar-to-bottom-bar height */}
          <div className="hidden lg:block relative min-h-0">
            <ChatSidebar
              roomId={roomId}
              playerId={playerId}
              playerName={playerName}
              className="absolute inset-0"
            />
          </div>

          {/* Controls aligned cleanly below the bottom player bar */}
          <div className="w-[min(calc(100vw-2.5rem),calc(100svh-19.5rem))] max-w-[560px] pt-0.5">
            <GameControl roomId={roomId} playerId={playerId} />
          </div>
        </div>
      </MaxWidthWrapper>
    </main>
  );
}

export default function PageWrapper({ params }: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-svh pt-[76px] flex flex-col items-center justify-center gap-3">
          <Loader2 className="h-6 w-6 animate-spin text-brand" strokeWidth={2} />
          <p className="text-sm text-ink-2">Loading game...</p>
        </main>
      }
    >
      <PageContent params={params} />
    </Suspense>
  );
}
