import { Button } from "@/Components/ui/button";
import { leaveQueue } from "@/lib/actions/online-players/leave-queue";
import { pusherClient } from "@/lib/pusher";
import useMatchStore from "@/store/useMatchStore";
import { Loader2 } from "lucide-react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function FindingMatch({
  setIsLoading,
}: {
  setIsLoading: React.Dispatch<
    React.SetStateAction<{
      join: boolean;
      create: boolean;
      check: boolean;
      enter: boolean;
    }>
  >;
}) {
  const { setMatchMaking } = useMatchStore((state) => state);
  const router = useRouter();
  const { data: session } = useSession();
  const playerId = session?.user?.id;

  useEffect(() => {
    if (!playerId) return;
    const channel = pusherClient.subscribe(`private-user-${playerId}`);

    const handleMatchFound = async (data: {
      player1: string;
      player2: string;
      roomId: string;
    }) => {
      try {
        setIsLoading((prev) => ({ ...prev, enter: true }));
        router.push(`/online-multiplayer/room/${data.roomId}`);
        setMatchMaking(false);
      } catch (error) {
        console.error("Error creating game:", error);
        setMatchMaking(false);
      }
    };

    const handleQueueTimeout = () => {
      setMatchMaking(false);
    };

    channel.bind("match-found", handleMatchFound);
    channel.bind("queue-timeout", handleQueueTimeout);

    return () => {
      channel.unbind("match-found", handleMatchFound);
      channel.unbind("queue-timeout", handleQueueTimeout);
      pusherClient.unsubscribe(`private-user-${playerId}`);
    };
  }, [playerId, router, session?.user?.name, setMatchMaking, setIsLoading]);

  if (!playerId) return null;

  return (
    <div className="rounded-lg border border-border bg-card p-8 text-center space-y-6">
      <div className="flex flex-col items-center gap-4">
        <div className="flex h-12 w-12 items-center justify-center rounded-full border border-brand/30 bg-brand/10">
          <Loader2
            className="h-5 w-5 animate-spin text-brand"
            strokeWidth={2}
          />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-2xl font-semibold tracking-tight text-foreground">
            Searching for an opponent
          </h2>
          <p className="text-sm text-ink-2">
            You will enter the board automatically once paired.
          </p>
        </div>
      </div>

      <Button
        onClick={() => {
          setMatchMaking(false);
          leaveQueue();
        }}
        variant="outline"
        size="lg"
        className="w-full"
      >
        Cancel search
      </Button>
    </div>
  );
}
