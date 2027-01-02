"use client";

import useMatchStore from "@/store/useMatchStore";
import { useStore } from "zustand";
import { joinQueue } from "@/lib/actions/online-players/join-queue";
import { Globe } from "lucide-react";
import { Button } from "@/Components/ui/button";

export function Matchmaking({ playerId }: { playerId: string }) {
  const { setMatchMaking } = useStore(useMatchStore, (state) => state);

  const handleSearch = async () => {
    if (!playerId) return console.error("No player id found");
    setMatchMaking(true);
    const result = await joinQueue();

    if (!result.success) console.error(result.error);
    return result;
  };

  return (
    <Button
      variant="brand"
      size="lg"
      onClick={handleSearch}
      className="w-full"
    >
      <Globe className="h-4 w-4" strokeWidth={1.75} />
      <span>Find online match</span>
    </Button>
  );
}
