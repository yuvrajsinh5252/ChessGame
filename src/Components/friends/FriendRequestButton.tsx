"use client";

import { useState } from "react";
import { Button } from "../ui/button";
import { UserPlus, UserMinus, Check, X, Clock } from "lucide-react";
import { handleFriendRequest } from "@/lib/actions/friends/friend.actions";

export function FriendRequestButton({
  targetUserId,
  initialStatus,
  initialDirection = null,
}: {
  targetUserId: string;
  initialStatus?: "PENDING" | "ACCEPTED" | "DECLINED" | null;
  initialDirection?: "incoming" | "outgoing" | null;
}) {
  const [status, setStatus] = useState(initialStatus ?? null);
  const [direction, setDirection] = useState(initialDirection);
  const [isLoading, setIsLoading] = useState(false);

  const runAction = async (
    action: string,
    nextStatus: "PENDING" | "ACCEPTED" | null,
    nextDirection: "incoming" | "outgoing" | null
  ) => {
    setIsLoading(true);
    try {
      await handleFriendRequest(action, targetUserId);
      setStatus(nextStatus);
      setDirection(nextDirection);
    } catch (error) {
      console.error("Error handling friend request:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (status === "ACCEPTED") {
    return (
      <Button
        size="sm"
        variant="outline"
        disabled={isLoading}
        onClick={() => runAction("remove-friend", null, null)}
      >
        <UserMinus className="h-4 w-4" strokeWidth={1.75} />
        Remove Friend
      </Button>
    );
  }

  if (status === "PENDING" && direction === "incoming") {
    return (
      <div className="flex items-center gap-2">
        <Button
          size="sm"
          variant="brand"
          disabled={isLoading}
          onClick={() => runAction("accept-friend", "ACCEPTED", null)}
        >
          <Check className="h-4 w-4" strokeWidth={1.75} />
          Accept Request
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={isLoading}
          onClick={() => runAction("decline-friend", null, null)}
        >
          <X className="h-4 w-4" strokeWidth={1.75} />
          Decline
        </Button>
      </div>
    );
  }

  if (status === "PENDING" && direction === "outgoing") {
    return (
      <Button
        size="sm"
        variant="outline"
        disabled={isLoading}
        onClick={() => runAction("cancel-request", null, null)}
      >
        <Clock className="h-4 w-4" strokeWidth={1.75} />
        Cancel Request
      </Button>
    );
  }

  return (
    <Button
      size="sm"
      variant="brand"
      disabled={isLoading}
      onClick={() => runAction("add-friend", "PENDING", "outgoing")}
    >
      <UserPlus className="h-4 w-4" strokeWidth={1.75} />
      Add Friend
    </Button>
  );
}
