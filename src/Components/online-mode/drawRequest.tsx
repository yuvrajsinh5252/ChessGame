"use client";

import useOnlineChessStore from "@/store/useOnlineChessStore";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/Components/ui/dialog";
import { drawAccepted, drawDeclined } from "@/lib/actions/game/draw";
import { Button } from "../ui/button";

export function DrawRequest({
  roomId,
  playerId,
}: {
  roomId: string;
  playerId: string;
}) {
  const { players, updatePlayersState } = useOnlineChessStore((state) => state);
  const res = players ? players.find((player) => player.id === playerId) : null;

  if (!res || res.drawRequest !== true) return null;

  const opponent = res.color === "white" ? "Black" : "White";

  return (
    <Dialog open={true}>
      <DialogContent className="sm:max-w-[360px]">
        <DialogHeader className="text-center sm:text-center space-y-1.5">
          <DialogTitle className="text-2xl">Accept draw?</DialogTitle>
          <DialogDescription>
            {opponent} has offered to end this game in a draw.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-2.5 pt-2">
          <Button
            variant="outline"
            onClick={() => {
              drawDeclined(roomId);
              updatePlayersState(
                players.map((player) => ({
                  ...player,
                  drawRequest: false,
                }))
              );
            }}
          >
            Decline
          </Button>
          <Button
            variant="brand"
            onClick={() => {
              drawAccepted(roomId);
              updatePlayersState(
                players.map((player) => ({
                  ...player,
                  drawRequest: false,
                }))
              );
            }}
          >
            Accept draw
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
