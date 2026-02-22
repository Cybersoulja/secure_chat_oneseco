import { useEffect, useRef } from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { format, isToday, isYesterday } from "date-fns";

export interface ChatMessage {
  id: string;
  content: string;
  userId: string;
  userName: string;
  userImage?: string | null;
  createdAt: string;
}

interface MessageListProps {
  messages: ChatMessage[];
  currentUserId: string;
  isLoading: boolean;
}

function formatMessageTime(dateStr: string) {
  const date = new Date(dateStr);
  return format(date, "h:mm a");
}

function formatDateSeparator(dateStr: string) {
  const date = new Date(dateStr);
  if (isToday(date)) return "Today";
  if (isYesterday(date)) return "Yesterday";
  return format(date, "MMMM d, yyyy");
}

function getDateKey(dateStr: string) {
  const date = new Date(dateStr);
  return format(date, "yyyy-MM-dd");
}

export function MessageList({ messages, currentUserId, isLoading }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  if (isLoading) {
    return (
      <div className="flex-1 p-4 space-y-4 overflow-y-auto">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="flex items-start gap-3">
            <Skeleton className="w-9 h-9 rounded-full shrink-0" />
            <div className="space-y-1.5 flex-1">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-4 w-full max-w-md" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (messages.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="text-center space-y-2">
          <p className="text-muted-foreground">No messages yet</p>
          <p className="text-sm text-muted-foreground">Be the first to say something!</p>
        </div>
      </div>
    );
  }

  let lastDateKey = "";

  return (
    <div ref={containerRef} className="flex-1 overflow-y-auto">
      <div className="p-4 space-y-1">
        {messages.map((msg) => {
          const dateKey = getDateKey(msg.createdAt);
          const showDateSep = dateKey !== lastDateKey;
          lastDateKey = dateKey;

          return (
            <div key={msg.id}>
              {showDateSep && (
                <div className="flex items-center gap-3 py-3">
                  <div className="flex-1 h-px bg-border" />
                  <span className="text-xs font-medium text-muted-foreground px-2">
                    {formatDateSeparator(msg.createdAt)}
                  </span>
                  <div className="flex-1 h-px bg-border" />
                </div>
              )}
              <MessageBubble
                message={msg}
                isOwn={msg.userId === currentUserId}
              />
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}

function MessageBubble({ message, isOwn }: { message: ChatMessage; isOwn: boolean }) {
  const initials = message.userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div
      data-testid={`message-${message.id}`}
      className="group flex items-start gap-2.5 py-1 px-2 rounded-md hover:bg-accent/50 transition-colors"
    >
      <Avatar className="w-8 h-8 mt-0.5 shrink-0">
        <AvatarImage src={message.userImage || undefined} />
        <AvatarFallback className="text-xs bg-primary/10 text-primary">{initials}</AvatarFallback>
      </Avatar>
      <div className="flex-1 min-w-0">
        <div className="flex items-baseline gap-2 flex-wrap">
          <span className={`text-sm font-semibold ${isOwn ? "text-primary" : ""}`}>
            {message.userName}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatMessageTime(message.createdAt)}
          </span>
        </div>
        <p className="text-sm leading-relaxed break-words whitespace-pre-wrap">{message.content}</p>
      </div>
    </div>
  );
}
