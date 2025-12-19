import { ChatMessage } from "../chat/useChatSession";

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.sender === "user";
  return (
    <div className="grid grid-cols-[auto,1fr] items-start gap-3">
      <div className="grid h-9 w-9 place-items-center rounded-xl bg-white/10 text-xs text-slate-200">
        {isUser ? "You" : "AI"}
      </div>
      <div
        className={`rounded-2xl border px-4 py-3 text-sm ${
          isUser
            ? "border-transparent bg-gradient-to-br from-accent to-accent-strong text-slate-950"
            : "border-white/10 bg-white/10 text-slate-100"
        }`}
      >
        <p className="mb-2 whitespace-pre-wrap break-words">{message.text}</p>
        <span className="text-xs text-slate-400">
          {new Date(message.createdAt).toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </span>
      </div>
    </div>
  );
}

export default MessageBubble