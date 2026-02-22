import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { SidebarProvider } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/app-sidebar";
import { ChatView } from "@/components/chat-view";
import { useAuth } from "@/hooks/use-auth";
import { useWebSocket } from "@/hooks/use-websocket";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/auth-utils";
import type { Channel } from "@shared/schema";

export default function ChatPage() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const [activeChannelId, setActiveChannelId] = useState<string | null>(null);
  const { isConnected, messages, onlineUsers, joinChannel, sendMessage } = useWebSocket(user?.id);

  useEffect(() => {
    if (!authLoading && !user) {
      window.location.href = "/api/login";
    }
  }, [user, authLoading]);

  const { data: channels = [], isLoading: channelsLoading } = useQuery<Channel[]>({
    queryKey: ["/api/channels"],
    enabled: !!user,
  });

  useEffect(() => {
    if (channels.length > 0 && !activeChannelId) {
      setActiveChannelId(channels[0].id);
      joinChannel(channels[0].id);
    }
  }, [channels, activeChannelId, joinChannel]);

  const createChannelMutation = useMutation({
    mutationFn: async ({ name, description }: { name: string; description: string }) => {
      const res = await apiRequest("POST", "/api/channels", { name, description });
      return res.json();
    },
    onSuccess: (newChannel: Channel) => {
      queryClient.invalidateQueries({ queryKey: ["/api/channels"] });
      setActiveChannelId(newChannel.id);
      joinChannel(newChannel.id);
      toast({ title: "Channel created", description: `#${newChannel.name} is ready` });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({ title: "Unauthorized", description: "Logging in again...", variant: "destructive" });
        setTimeout(() => { window.location.href = "/api/login"; }, 500);
        return;
      }
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const handleSelectChannel = (id: string) => {
    setActiveChannelId(id);
    joinChannel(id);
  };

  const handleSendMessage = (content: string) => {
    if (activeChannelId) {
      sendMessage(activeChannelId, content);
    }
  };

  const activeChannel = channels.find((c) => c.id === activeChannelId) || null;

  const onlineUserNames = onlineUsers.map((u) => u.name);

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  if (authLoading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!user) return null;

  return (
    <SidebarProvider style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <AppSidebar
          channels={channels}
          activeChannelId={activeChannelId}
          onSelectChannel={handleSelectChannel}
          onCreateChannel={(name, description) => createChannelMutation.mutate({ name, description })}
          user={user}
          onlineUsers={onlineUserNames}
          isLoading={channelsLoading}
        />
        <main className="flex-1 min-w-0">
          <ChatView
            channel={activeChannel}
            messages={messages}
            currentUserId={user.id}
            onSendMessage={handleSendMessage}
            isLoading={!isConnected && messages.length === 0}
            memberCount={onlineUsers.length}
          />
        </main>
      </div>
    </SidebarProvider>
  );
}
