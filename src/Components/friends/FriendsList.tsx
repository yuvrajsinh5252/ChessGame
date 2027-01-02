"use client";

import { useEffect, useState } from "react";
import { Button } from "../ui/button";
import Image from "next/image";
import Link from "next/link";
import { Check, Loader2, UserMinus, X } from "lucide-react";
import {
  getFriends,
  getPendingFriendRequests,
  handleFriendRequest,
} from "@/lib/actions/friends/friend.actions";

interface Friend {
  id: string;
  name: string | null;
  image: string | null;
  status?: "ONLINE" | "OFFLINE" | "IN_GAME";
}

interface PendingRequest {
  id: string;
  name: string | null;
  image: string | null;
}

export function FriendsList() {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [pendingRequests, setPendingRequests] = useState<PendingRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isActionLoading, setIsActionLoading] = useState<string | null>(null);

  const refreshLists = async () => {
    const [friendsData, pendingData] = await Promise.all([
      getFriends(),
      getPendingFriendRequests(),
    ]);
    setFriends(friendsData);
    setPendingRequests(pendingData);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        await refreshLists();
      } catch (error) {
        console.error("Error fetching friends data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleFriendAction = async (action: string, userId: string) => {
    setIsActionLoading(userId);
    try {
      await handleFriendRequest(action, userId);
      await refreshLists();
    } catch (error) {
      console.error("Error handling friend request:", error);
    } finally {
      setIsActionLoading(null);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-2.5">
        {[0, 1].map((j) => (
          <div
            key={j}
            className="h-14 rounded-md border border-border bg-surface-2/60 animate-pulse"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {pendingRequests.length > 0 && (
        <div className="space-y-2.5">
          <h3 className="text-xs font-medium text-ink-3">
            Pending requests ({pendingRequests.length})
          </h3>
          <div className="space-y-2 overflow-y-auto no-scrollbar max-h-40">
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                className="flex items-center justify-between gap-3 rounded-md border border-border bg-background p-2.5"
              >
                <Link
                  href={`/profile/${req.id}`}
                  className="flex items-center gap-2.5 min-w-0 hover:opacity-85"
                >
                  <Image
                    src={req.image || "/logo2.png"}
                    alt={req.name || "User"}
                    width={36}
                    height={36}
                    className="h-9 w-9 shrink-0 rounded-full border border-border object-cover"
                  />
                  <span className="text-sm font-medium text-foreground truncate">
                    {req.name}
                  </span>
                </Link>
                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    size="icon"
                    variant="brand"
                    className="h-8 w-8"
                    onClick={() => handleFriendAction("accept-friend", req.id)}
                    disabled={isActionLoading === req.id}
                    aria-label="Accept friend request"
                  >
                    <Check className="h-4 w-4" strokeWidth={1.75} />
                  </Button>
                  <Button
                    size="icon"
                    variant="outline"
                    className="h-8 w-8"
                    onClick={() => handleFriendAction("decline-friend", req.id)}
                    disabled={isActionLoading === req.id}
                    aria-label="Decline friend request"
                  >
                    <X className="h-4 w-4" strokeWidth={1.75} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2.5">
        <h3 className="text-xs font-medium text-ink-3">
          Friends ({friends.length})
        </h3>
        {friends.length === 0 ? (
          <p className="rounded-md border border-dashed border-border py-5 text-center text-xs text-ink-3">
            No friends added yet. Search for players above.
          </p>
        ) : (
          <div className="space-y-2 overflow-y-auto no-scrollbar max-h-48">
            {friends.map((friend) => (
              <div
                key={friend.id}
                className="flex items-center justify-between gap-3 rounded-md border border-border bg-background p-2.5"
              >
                <Link
                  href={`/profile/${friend.id}`}
                  className="flex items-center gap-2.5 min-w-0 hover:opacity-85"
                >
                  <div className="relative shrink-0">
                    <Image
                      src={friend.image || "/logo2.png"}
                      alt={friend.name || "User"}
                      width={36}
                      height={36}
                      className="h-9 w-9 rounded-full border border-border object-cover"
                    />
                    <span
                      aria-hidden="true"
                      className={`absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-card ${
                        friend.status === "ONLINE"
                          ? "bg-sage"
                          : friend.status === "IN_GAME"
                          ? "bg-ochre"
                          : "bg-ink-3"
                      }`}
                    />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-sm font-medium text-foreground truncate">
                      {friend.name}
                    </span>
                    <span className="block text-[11px] text-ink-3">
                      {friend.status === "ONLINE"
                        ? "Online"
                        : friend.status === "IN_GAME"
                        ? "In game"
                        : "Offline"}
                    </span>
                  </div>
                </Link>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-8 w-8 text-ink-3 hover:text-brand"
                  aria-label={`Remove ${friend.name || "friend"}`}
                  onClick={() => handleFriendAction("remove-friend", friend.id)}
                  disabled={isActionLoading === friend.id}
                >
                  {isActionLoading === friend.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UserMinus className="h-4 w-4" strokeWidth={1.75} />
                  )}
                </Button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
