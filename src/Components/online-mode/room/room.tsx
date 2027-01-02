"use client";

import { Input } from "../../ui/input";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { pusherClient } from "@/lib/pusher";
import { ArrowRight, Loader2, LogIn, Plus } from "lucide-react";
import { ShareLink } from "./shareLink";
import { JoinGame } from "@/lib/actions/room/join-game";
import useChatStore from "@/store/useChatStore";
import { Button } from "@/Components/ui/button";
import { Matchmaking } from "./matchMaking";
import { useStore } from "zustand";
import useMatchStore from "@/store/useMatchStore";
import { FindingMatch } from "./findMatch";
import { signIn, useSession } from "next-auth/react";
import { CheckGame } from "@/lib/actions/room/check-game";
import { CreateRoom, DeleteRoom } from "@/lib/actions/room/crud-game";

export default function Room() {
  const { setRoomId: setRoomChatId } = useChatStore((state) => state);
  const { isMatchmaking } = useStore(useMatchStore, (state) => state);

  const router = useRouter();
  const [id, setId] = useState<string>("");
  const [roomid, setRoomid] = useState<string>("");
  const [isGame, setIsGame] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<{
    join: boolean;
    create: boolean;
    check: boolean;
    enter: boolean;
  }>({
    join: false,
    create: false,
    check: true,
    enter: false,
  });

  const { data: session, status } = useSession();
  const playerId = session?.user?.id;

  useEffect(() => {
    if (!roomid || !playerId) return;

    const channel = pusherClient.subscribe(`private-room-${roomid}`);
    channel.bind("player-joined", () => {
      setIsLoading((prev) => ({ ...prev, enter: true }));
      setRoomChatId(roomid);
      router.push(`/online-multiplayer/room/${roomid}`);
    });

    return () => {
      channel.unbind_all();
      pusherClient.unsubscribe(`private-room-${roomid}`);
    };
  }, [roomid, playerId, router, setRoomChatId]);

  useEffect(() => {
    const checkExistingGame = async () => {
      if (!playerId) {
        setIsLoading((prev) => ({ ...prev, check: false }));
        return;
      }

      try {
        const game = await CheckGame();

        if (game && game.roomId && (game.winner === "none" || !game.winner)) {
          setRoomChatId(game.roomId);
          setRoomid(game.roomId);
          if (game.players.length === 2) setIsGame(true);
        }
      } catch (err) {
        console.error("Failed to check existing game:", err);
      } finally {
        setIsLoading((prev) => ({ ...prev, check: false }));
      }
    };

    checkExistingGame();
  }, [playerId, router, setRoomChatId]);

  if (isGame && roomid && !isLoading.check) {
    return (
      <div className="w-full max-w-md rounded-lg border border-border bg-card p-8 text-center space-y-5">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-sage">
            Active match
          </p>
          <h1 className="text-2xl font-semibold text-foreground">
            Your board is waiting
          </h1>
          <p className="text-sm text-ink-2">
            You already have an unfinished online game in progress.
          </p>
        </div>
        <Button
          variant="brand"
          size="lg"
          onClick={() => router.push(`/online-multiplayer/room/${roomid}`)}
          className="w-full"
        >
          Resume game
          <ArrowRight className="h-4 w-4" strokeWidth={1.75} />
        </Button>
      </div>
    );
  }

  if (
    status === "loading" ||
    (status === "authenticated" && isLoading.check) ||
    status === "unauthenticated"
  ) {
    return (
      <div className="reveal-item w-full max-w-md rounded-lg border border-border bg-card p-8 text-center space-y-6">
        {status === "loading" ||
        (status === "authenticated" && isLoading.check) ? (
          <div className="flex flex-col items-center gap-3 py-4">
            <Loader2 className="h-6 w-6 animate-spin text-brand" strokeWidth={2} />
            <span className="text-sm text-ink-2">
              Checking active games...
            </span>
          </div>
        ) : (
          <>
            <div className="space-y-2.5">
              <h1 className="text-3xl font-semibold tracking-tight text-foreground">
                Sign in to play online
              </h1>
              <p className="text-sm text-ink-2 leading-relaxed">
                Online rooms, matchmaking, ratings, and friend lists require a
                Google or GitHub account.
              </p>
            </div>
            <Button
              variant="brand"
              size="lg"
              onClick={() => signIn()}
              className="w-full"
            >
              <LogIn className="h-4 w-4" strokeWidth={1.75} />
              Sign in
            </Button>
          </>
        )}
      </div>
    );
  }

  const createRoom = async () => {
    setError(null);
    try {
      setIsLoading((prev) => ({ ...prev, create: true }));
      const data = await CreateRoom();
      if (data.roomId) {
        setRoomid(data.roomId);
      } else {
        throw new Error("Failed to create room");
      }
    } catch {
      setError("Could not create a room right now. Please try again.");
    } finally {
      setIsLoading((prev) => ({ ...prev, create: false }));
    }
  };

  const joinRoom = async (roomId: string) => {
    setError(null);
    if (!roomId.trim()) {
      setError("Please enter a valid room ID.");
      return;
    }

    try {
      setIsLoading((prev) => ({ ...prev, join: true }));
      const data = await JoinGame({ roomId: roomId.trim() });
      if (data === "Error") {
        setError("Room not found, full, or you are already in another room.");
        return;
      }

      setRoomChatId(roomId.trim());
      setIsLoading((prev) => ({ ...prev, enter: true }));
      router.push(`/online-multiplayer/room/${roomId.trim()}`);
    } catch {
      setError("Failed to join room. Please try again.");
    } finally {
      setIsLoading((prev) => ({ ...prev, join: false }));
    }
  };

  const handleDelete = async () => {
    await DeleteRoom(roomid);
    setRoomid("");
  };

  if (isMatchmaking) {
    return (
      <div className="w-full max-w-md">
        <FindingMatch setIsLoading={setIsLoading} />
      </div>
    );
  }

  if (isLoading.enter) {
    return (
      <div className="w-full max-w-md rounded-md border border-border bg-card p-8 text-center">
        <div className="flex flex-col items-center gap-3 py-4">
          <Loader2 className="h-6 w-6 animate-spin text-brand" strokeWidth={2} />
          <span className="text-sm text-ink-2">Entering the board...</span>
        </div>
      </div>
    );
  }

  const hasOpenRoom = roomid !== "" && roomid !== "Error";

  return (
    <div className="w-full max-w-md space-y-5">
      <div className="reveal-item text-center space-y-1.5 mb-1">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground">
          Online match
        </h1>
        <p className="text-sm text-ink-2">
          Play a random opponent or invite a friend.
        </p>
      </div>

      {/* Quick pairing card */}
      <section className="rounded-lg border border-border bg-card p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-foreground">
            Quick pairing
          </h2>
          <p className="text-xs text-ink-2">
            Match automatically with the next available player online.
          </p>
        </div>
        <Matchmaking playerId={playerId!} />
      </section>

      {/* Private room card */}
      <section className="rounded-lg border border-border bg-card p-6 space-y-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-foreground">
            Private room
          </h2>
          <p className="text-xs text-ink-2">
            Enter a friend&apos;s room ID or generate your own.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            joinRoom(id);
          }}
          className="flex gap-2"
        >
          <Input
            type="text"
            value={id}
            onChange={(e) => {
              setId(e.target.value);
              if (error) setError(null);
            }}
            placeholder="Paste room ID..."
            aria-label="Room ID"
            className="font-mono text-sm"
            disabled={hasOpenRoom}
          />
          <Button
            type="submit"
            disabled={isLoading.join || hasOpenRoom}
            className="shrink-0"
          >
            {isLoading.join ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              "Join"
            )}
          </Button>
        </form>

        {error && (
          <p role="alert" className="text-xs font-medium text-brand">
            {error}
          </p>
        )}

        <div className="flex items-center gap-3 text-xs text-ink-3">
          <span className="h-px flex-1 bg-border" />
          <span>or</span>
          <span className="h-px flex-1 bg-border" />
        </div>

        {hasOpenRoom ? (
          <ShareLink onDelete={handleDelete} roomid={roomid} />
        ) : (
          <Button
            variant="outline"
            size="lg"
            onClick={createRoom}
            disabled={isLoading.create}
            className="w-full"
          >
            {isLoading.create ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Creating room...</span>
              </>
            ) : (
              <>
                <Plus className="h-4 w-4" strokeWidth={1.75} />
                <span>Create private room</span>
              </>
            )}
          </Button>
        )}
      </section>
    </div>
  );
}
