import PusherClient from "pusher-js";

const pusherKey = process.env.NEXT_PUBLIC_PUSHER_APP_KEY;

export const pusherClient =
  typeof window !== "undefined" && pusherKey
    ? new PusherClient(pusherKey, {
        cluster: process.env.NEXT_PUBLIC_PUSHER_APP_CLUSTER || "ap2",
        authEndpoint: "/api/pusher-auth",
        authTransport: "ajax",
      })
    : (null as unknown as PusherClient);
