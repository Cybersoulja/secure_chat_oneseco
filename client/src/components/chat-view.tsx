import { Hash, Users } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { MessageList, type ChatMessage } from "./message-list";
import { MessageInput } from "./message-input";
import type { Channel } from "@shared/schema";

interface ChatViewProps {
  channel: Channel | null;
  messages: ChatMessage[];
  currentUserId: string;
  onSendMessage: (content: string) => void;
  isLoading: boolean;
  memberCount: number;
}

export function ChatView({
  channel,
  messages,
  currentUserId,
  onSendMessage,
  isLoading,
  memberCount,
}: ChatViewProps) {
  if (!channel) {
    return (
      <div className="flex flex-col h-full">
        <header className="flex items-center gap-2 p-3 border-b h-14">
          <SidebarTrigger data-testid="button-sidebar-toggle" />
        </header>
        <div className="flex-1 flex items-center justify-center p-8">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto">
              <Hash className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-xl font-semibold">Welcome to Wavelink</h2>
            <p className="text-sm text-muted-foreground max-w-sm">
              Select a channel from the sidebar to start chatting, or create a new one.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <header className="flex items-center justify-between gap-2 p-3 border-b h-14 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <SidebarTrigger data-testid="button-sidebar-toggle" />
          <div className="w-px h-5 bg-border mx-1" />
          <Hash className="w-4 h-4 text-muted-foreground shrink-0" />
          <span className="font-semibold truncate" data-testid="text-channel-name">{channel.name}</span>
          {channel.description && (
            <>
              <div className="w-px h-5 bg-border mx-1 hidden sm:block" />
              <span className="text-sm text-muted-foreground truncate hidden sm:block">
                {channel.description}
              </span>
            </>
          )}
        </div>
        <div className="flex items-center gap-1 text-muted-foreground text-sm shrink-0">
          <Users className="w-4 h-4" />
          <span data-testid="text-member-count">{memberCount}</span>
        </div>
      </header>

      <MessageList
        messages={messages}
        currentUserId={currentUserId}
        isLoading={isLoading}
      />

      <MessageInput
        onSend={onSendMessage}
        channelName={channel.name}
      />
    </div>
  );
}
