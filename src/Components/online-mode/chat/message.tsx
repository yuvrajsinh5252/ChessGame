import { Message } from "@/store/useChatStore";

export function ChatMessage({
  messages,
  playerId,
}: {
  messages: Message[];
  playerId: string;
}) {
  const sortedMessages = [...messages].sort(
    (a, b) =>
      (a.timestamp ? new Date(a.timestamp).getTime() : 0) -
      (b.timestamp ? new Date(b.timestamp).getTime() : 0)
  );

  return (
    <div className="flex flex-col gap-2">
      {sortedMessages.map((message, index) => {
        const isSelf = playerId === message.user;
        const prev = index > 0 ? sortedMessages[index - 1] : null;
        const showSender = !isSelf && (!prev || prev.user !== message.user);
        return (
          <div
            key={message.clientId || message.id}
            className={`flex flex-col gap-1 ${
              isSelf ? "items-end" : "items-start"
            }`}
          >
            {showSender && (
              <span className="px-1 text-[11px] font-medium text-ink-3 truncate max-w-[85%]">
                {message.name}
              </span>
            )}
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2 ${
                isSelf
                  ? "rounded-br-sm bg-brand text-brand-foreground"
                  : "rounded-bl-sm bg-surface-2 text-foreground"
              }`}
            >
              <span className="block text-sm leading-snug break-words">
                {message.content}
              </span>
            </div>
            {message.timestamp && (
              <span className="px-1 font-mono text-[10px] tabular-nums text-ink-3">
                {new Date(message.timestamp).toLocaleTimeString([], {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </span>
            )}
          </div>
        );
      })}
    </div>
  );
}
