"use client";

import { useState } from "react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import { Check, Loader2, Search, UserPlus } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { searchUsers } from "@/lib/actions/friends/user.actions";
import { handleFriendRequest } from "@/lib/actions/friends/friend.actions";

interface UserSearchResult {
  id: string;
  name: string | null;
  image: string | null;
  friendshipStatus: "PENDING" | "ACCEPTED" | "DECLINED" | null;
  friendshipDirection: "incoming" | "outgoing" | null;
}

export function UserSearch() {
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<UserSearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isActionLoading, setIsActionLoading] = useState<string | null>(null);

  const handleSearch = async () => {
    if (searchQuery.trim().length < 2) return;

    setIsLoading(true);
    try {
      const results = await searchUsers(searchQuery);
      setSearchResults(results);
    } catch (error) {
      console.error("Error searching users:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAction = async (
    action: "add-friend" | "accept-friend",
    userId: string
  ) => {
    setIsActionLoading(userId);
    try {
      await handleFriendRequest(action, userId);
      setSearchResults((prev) =>
        prev.map((user) =>
          user.id === userId
            ? {
                ...user,
                friendshipStatus:
                  action === "accept-friend" ? "ACCEPTED" : "PENDING",
                friendshipDirection:
                  action === "accept-friend" ? null : "outgoing",
              }
            : user
        )
      );
    } catch (error) {
      console.error("Error updating friend status:", error);
    } finally {
      setIsActionLoading(null);
    }
  };

  return (
    <div className="space-y-3">
      <div className="flex gap-2">
        <Input
          placeholder="Search players by name..."
          aria-label="Search players"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          disabled={isLoading}
        />
        <Button
          onClick={handleSearch}
          disabled={isLoading}
          size="icon"
          aria-label="Search"
          className="h-10 w-10 shrink-0"
        >
          {isLoading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" strokeWidth={1.75} />
          )}
        </Button>
      </div>

      {isLoading ? (
        <div className="space-y-2">
          {[0, 1].map((i) => (
            <div
              key={i}
              className="h-14 rounded-md border border-border bg-surface-2/60 animate-pulse"
            />
          ))}
        </div>
      ) : (
        searchResults.length > 0 && (
          <div className="space-y-2 overflow-y-auto no-scrollbar max-h-44">
            {searchResults.map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between gap-3 rounded-md border border-border bg-background p-2.5"
              >
                <Link
                  href={`/profile/${user.id}`}
                  className="flex items-center gap-2.5 min-w-0 hover:opacity-85"
                >
                  <Image
                    src={user.image || "/logo2.png"}
                    alt={user.name || "User"}
                    width={36}
                    height={36}
                    className="h-9 w-9 shrink-0 rounded-full border border-border object-cover"
                  />
                  <span className="text-sm font-medium text-foreground truncate">
                    {user.name}
                  </span>
                </Link>
                {user.friendshipStatus === "ACCEPTED" ? (
                  <span className="text-xs font-medium text-sage shrink-0">
                    Friends
                  </span>
                ) : user.friendshipStatus === "PENDING" &&
                  user.friendshipDirection === "outgoing" ? (
                  <span className="text-xs text-ink-3 shrink-0">
                    Sent
                  </span>
                ) : user.friendshipStatus === "PENDING" &&
                  user.friendshipDirection === "incoming" ? (
                  <Button
                    size="sm"
                    variant="brand"
                    onClick={() => handleAction("accept-friend", user.id)}
                    disabled={isActionLoading === user.id}
                  >
                    {isActionLoading === user.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <>
                        <Check className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span className="max-sm:hidden">Accept</span>
                      </>
                    )}
                  </Button>
                ) : (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleAction("add-friend", user.id)}
                    disabled={isActionLoading === user.id}
                  >
                    {isActionLoading === user.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <>
                        <UserPlus className="h-3.5 w-3.5" strokeWidth={1.75} />
                        <span className="max-sm:hidden">Add</span>
                      </>
                    )}
                  </Button>
                )}
              </div>
            ))}
          </div>
        )
      )}
    </div>
  );
}
