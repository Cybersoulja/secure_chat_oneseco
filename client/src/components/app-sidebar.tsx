import { useState } from "react";
import { Hash, Plus, LogOut, Settings, ChevronDown } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import type { Channel } from "@shared/schema";
import type { User } from "@shared/models/auth";

interface AppSidebarProps {
  channels: Channel[];
  activeChannelId: string | null;
  onSelectChannel: (id: string) => void;
  onCreateChannel: (name: string, description: string) => void;
  user: User | null;
  onlineUsers: string[];
  isLoading: boolean;
}

export function AppSidebar({
  channels,
  activeChannelId,
  onSelectChannel,
  onCreateChannel,
  user,
  onlineUsers,
  isLoading,
}: AppSidebarProps) {
  const [createOpen, setCreateOpen] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelDesc, setNewChannelDesc] = useState("");

  const handleCreate = () => {
    if (!newChannelName.trim()) return;
    onCreateChannel(newChannelName.trim(), newChannelDesc.trim());
    setNewChannelName("");
    setNewChannelDesc("");
    setCreateOpen(false);
  };

  const initials = user
    ? `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase() || "U"
    : "U";

  return (
    <Sidebar>
      <SidebarHeader className="p-4 border-b">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 rounded-md bg-primary flex items-center justify-center shrink-0">
            <Hash className="w-3.5 h-3.5 text-primary-foreground" />
          </div>
          <span className="font-semibold text-base tracking-tight">Wavelink</span>
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <div className="flex items-center justify-between gap-2 px-2 py-1">
            <SidebarGroupLabel className="p-0 text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Channels
            </SidebarGroupLabel>
            <Dialog open={createOpen} onOpenChange={setCreateOpen}>
              <DialogTrigger asChild>
                <Button size="icon" variant="ghost" data-testid="button-create-channel">
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create a channel</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Name</label>
                    <Input
                      data-testid="input-channel-name"
                      placeholder="e.g. general"
                      value={newChannelName}
                      onChange={(e) => setNewChannelName(e.target.value)}
                      onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Description (optional)</label>
                    <Textarea
                      data-testid="input-channel-description"
                      placeholder="What's this channel about?"
                      value={newChannelDesc}
                      onChange={(e) => setNewChannelDesc(e.target.value)}
                      className="resize-none"
                    />
                  </div>
                  <Button
                    data-testid="button-submit-channel"
                    className="w-full"
                    onClick={handleCreate}
                    disabled={!newChannelName.trim()}
                  >
                    Create Channel
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
          <SidebarGroupContent>
            <SidebarMenu>
              {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <SidebarMenuItem key={i}>
                    <div className="px-2 py-1.5">
                      <Skeleton className="h-5 w-full rounded" />
                    </div>
                  </SidebarMenuItem>
                ))
              ) : channels.length === 0 ? (
                <div className="px-3 py-6 text-center">
                  <p className="text-xs text-muted-foreground">No channels yet</p>
                  <p className="text-xs text-muted-foreground mt-1">Create one to get started</p>
                </div>
              ) : (
                channels.map((channel) => (
                  <SidebarMenuItem key={channel.id}>
                    <SidebarMenuButton
                      data-testid={`button-channel-${channel.id}`}
                      onClick={() => onSelectChannel(channel.id)}
                      data-active={activeChannelId === channel.id}
                      className="data-[active=true]:bg-sidebar-accent"
                    >
                      <Hash className="w-4 h-4 shrink-0 text-muted-foreground" />
                      <span className="truncate">{channel.name}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))
              )}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <SidebarGroup>
          <SidebarGroupLabel className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            Online — {onlineUsers.length}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <div className="px-2 space-y-1">
              {onlineUsers.length === 0 ? (
                <p className="text-xs text-muted-foreground px-2 py-2" data-testid="text-no-one-online">No one online</p>
              ) : (
                onlineUsers.map((name) => (
                  <div key={name} className="flex items-center gap-2 px-2 py-1 rounded text-sm" data-testid={`user-online-${name}`}>
                    <div className="w-2 h-2 rounded-full bg-status-online shrink-0" />
                    <span className="truncate text-sm">{name}</span>
                  </div>
                ))
              )}
            </div>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="border-t p-3">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button
              data-testid="button-user-menu"
              className="w-full flex items-center gap-2 rounded-md p-1.5 text-left hover-elevate"
            >
              <Avatar className="w-8 h-8">
                <AvatarImage src={user?.profileImageUrl || undefined} />
                <AvatarFallback className="text-xs bg-primary/10 text-primary">{initials}</AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {user?.firstName} {user?.lastName}
                </p>
                <p className="text-xs text-muted-foreground truncate">{user?.email}</p>
              </div>
              <ChevronDown className="w-4 h-4 text-muted-foreground shrink-0" />
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuItem asChild>
              <a href="/api/logout" className="flex items-center gap-2" data-testid="button-logout">
                <LogOut className="w-4 h-4" />
                Sign out
              </a>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
