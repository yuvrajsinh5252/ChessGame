import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import { notFound } from "next/navigation";
import { FriendRequestButton } from "@/Components/friends/FriendRequestButton";
import { QuickStats } from "@/Components/profile/quickStats";
import MaxWidthWrapper from "@/Components/common/MaxWidthWrapper";
import Link from "next/link";
import { Metadata } from "next";
import { generatePageSEO } from "@/lib/seo";

type Params = Promise<{
  userId: string;
}>;

export async function generateMetadata(props: {
  params: Params;
}): Promise<Metadata> {
  const user = await prisma.user.findUnique({
    where: { id: (await props.params).userId },
    select: {
      id: true,
      name: true,
      image: true,
      userStats: {
        select: {
          rating: true,
          gamesPlayed: true,
          wins: true,
          losses: true,
        },
      },
    },
  });

  if (!user) {
    return generatePageSEO({
      title: "Profile Not Found",
      description: "The requested user profile could not be found.",
      image: "chess.png",
      path: "profile",
    });
  }

  const rating = user.userStats?.rating || 1200;
  const gamesPlayed = user.userStats?.gamesPlayed || 0;
  const wins = user.userStats?.wins || 0;
  const losses = user.userStats?.losses || 0;

  const description = `${user.name} is a Chessmate player with ${gamesPlayed} games played. Rating: ${rating}. Win/Loss: ${wins}/${losses}. View their achievements and match history.`;

  return generatePageSEO({
    title: `${user.name}'s Profile`,
    description: description,
    image: user.image || "chess.png",
    path: `profile/${user.id}`,
  });
}

export default async function Page(props: { params: Params }) {
  const { userId } = await props.params;
  const session = await auth();
  const currentUserId = session?.user?.id;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      image: true,
      userStats: true,
      gameHistory: {
        orderBy: {
          createdAt: "desc",
        },
        take: 10,
      },
    },
  });

  if (!user) {
    notFound();
  }

  const friendship = currentUserId
    ? await prisma.friendship.findFirst({
        where: {
          OR: [
            { senderId: currentUserId, receiverId: userId },
            { senderId: userId, receiverId: currentUserId },
          ],
        },
      })
    : null;

  const mutualFriends = currentUserId
    ? await prisma.friendship.findMany({
        where: {
          AND: [
            {
              OR: [{ senderId: currentUserId }, { receiverId: currentUserId }],
              status: "ACCEPTED",
            },
            {
              OR: [{ senderId: userId }, { receiverId: userId }],
              status: "ACCEPTED",
            },
          ],
        },
        include: {
          sender: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
          receiver: {
            select: {
              id: true,
              name: true,
              image: true,
            },
          },
        },
      })
    : [];

  return (
    <main className="min-h-svh pt-24 pb-16">
      <MaxWidthWrapper>
        <header className="reveal-item flex flex-col sm:flex-row sm:items-center justify-between gap-6 border-b border-border pb-8 mb-8">
          <div className="flex items-center gap-5 min-w-0">
            <Image
              src={user.image || "/logo2.png"}
              alt={user.name || "User"}
              width={88}
              height={88}
              className="h-20 w-20 sm:h-[88px] sm:w-[88px] shrink-0 rounded-full border border-border object-cover"
            />
            <div className="min-w-0 space-y-2">
              <div>
                <p className="text-xs font-medium text-ink-3">
                  Player
                </p>
                <h1 className="mt-0.5 text-3xl font-semibold tracking-tight text-foreground truncate">
                  {user.name}
                </h1>
              </div>

              {currentUserId && currentUserId !== userId && (
                <FriendRequestButton
                  targetUserId={userId}
                  initialStatus={friendship?.status ?? null}
                  initialDirection={
                    friendship
                      ? friendship.senderId === currentUserId
                        ? "outgoing"
                        : "incoming"
                      : null
                  }
                />
              )}
            </div>
          </div>

          <div className="flex sm:flex-col items-baseline sm:items-end justify-between shrink-0">
            <span className="text-xs font-medium text-ink-3">
              Elo rating
            </span>
            <span className="font-mono text-3xl font-medium tabular-nums text-brand">
              {user.userStats?.rating || 1200}
            </span>
          </div>
        </header>

        <QuickStats userProfile={user.userStats!} />

        {mutualFriends && mutualFriends.length > 0 && (
          <section className="rounded-md border border-border bg-card p-6">
            <h2 className="font-display text-xl font-semibold text-foreground mb-4">
              Mutual Friends
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
              {mutualFriends.map((item) => {
                const friend =
                  item.sender.id === userId ? item.receiver : item.sender;
                return (
                  <Link
                    key={friend.id}
                    href={`/profile/${friend.id}`}
                    className="flex items-center gap-3 rounded-md border border-border bg-background p-3 transition-colors hover:bg-surface-2"
                  >
                    <Image
                      src={friend.image || "/logo2.png"}
                      alt={friend.name || "User"}
                      width={36}
                      height={36}
                      className="h-9 w-9 rounded-full border border-border object-cover"
                    />
                    <span className="text-sm font-medium text-foreground truncate">
                      {friend.name}
                    </span>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </MaxWidthWrapper>
    </main>
  );
}
