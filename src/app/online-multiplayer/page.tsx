import Room from "@/Components/online-mode/room/room";
import MaxWidthWrapper from "@/Components/common/MaxWidthWrapper";
import type { Metadata } from "next";
import { generatePageSEO } from "@/lib/seo";

export const metadata: Metadata = generatePageSEO({
  title: "Online Multiplayer Chess",
  description:
    "Play chess online against players from around the world. Join the global chess community with real-time matchmaking, competitive games, and fair play. Find opponents and improve your chess skills.",
  image: "online.png",
  path: "online-multiplayer",
});

export default function Page() {
  return (
    <main className="min-h-svh pt-24 pb-16 flex items-center justify-center">
      <MaxWidthWrapper className="flex justify-center">
        <Room />
      </MaxWidthWrapper>
    </main>
  );
}
