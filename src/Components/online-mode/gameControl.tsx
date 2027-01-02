import { Flag, Handshake, LogOut } from "lucide-react";
import { Button } from "../ui/button";
import useOnlineChessStore from "@/store/useOnlineChessStore";
import { handlePlayerResign } from "@/lib/actions/game/helper";
import { handlePlayerDraw } from "@/lib/actions/game/draw";

export function GameControl({
  playerId,
  roomId,
}: {
  playerId: string;
  roomId: string;
}) {
  const { players, updatePlayersState } = useOnlineChessStore((state) => state);
  const drawRequest = players.some((p) => p.drawRequest);

  return (
    <div
      role="toolbar"
      aria-label="Match actions"
      className="flex w-full items-center justify-between gap-2 pt-2 border-t border-border/60"
    >
      <Button
        variant="ghost"
        size="sm"
        disabled={drawRequest}
        className="text-ink-2 hover:text-foreground"
        onClick={() => {
          updatePlayersState(
            players.map((p) =>
              p.id !== playerId ? { ...p, drawRequest: true } : p
            )
          );
          handlePlayerDraw(roomId);
        }}
      >
        <Handshake className="h-4 w-4" strokeWidth={1.75} />
        <span>{drawRequest ? "Draw sent" : "Offer draw"}</span>
      </Button>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="sm"
          className="text-ink-2 hover:text-destructive"
          onClick={async () => {
            if (window.confirm("Are you sure you want to resign?")) {
              await handlePlayerResign(roomId);
              window.location.href = "/";
            }
          }}
        >
          <Flag className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span>Resign</span>
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="text-ink-2 hover:text-foreground"
          onClick={async () => {
            if (window.confirm("Are you sure you want to leave the game?")) {
              await handlePlayerResign(roomId);
              window.location.href = "/";
            }
          }}
        >
          <LogOut className="h-3.5 w-3.5" strokeWidth={1.75} />
          <span className="max-sm:hidden">Leave</span>
        </Button>
      </div>
    </div>
  );
}
