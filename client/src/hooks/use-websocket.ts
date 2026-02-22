import { useState, useEffect, useRef, useCallback } from "react";
import type { ChatMessage } from "@/components/message-list";

export type WSMessage =
  | { type: "message"; data: ChatMessage }
  | { type: "history"; data: ChatMessage[] }
  | { type: "presence"; data: { onlineUsers: { id: string; name: string }[] } }
  | { type: "joined_channel"; data: { channelId: string } }
  | { type: "error"; data: { message: string } };

export function useWebSocket(userId: string | undefined) {
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [onlineUsers, setOnlineUsers] = useState<{ id: string; name: string }[]>([]);
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const activeChannelRef = useRef<string | null>(null);

  const connect = useCallback(() => {
    if (!userId) return;

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const ws = new WebSocket(`${protocol}//${window.location.host}/ws`);
    wsRef.current = ws;

    ws.onopen = () => {
      setIsConnected(true);
      if (activeChannelRef.current) {
        ws.send(JSON.stringify({ type: "join_channel", channelId: activeChannelRef.current }));
      }
    };

    ws.onmessage = (event) => {
      try {
        const msg: WSMessage = JSON.parse(event.data);
        switch (msg.type) {
          case "message":
            setMessages((prev) => [...prev, msg.data]);
            break;
          case "history":
            setMessages(msg.data);
            break;
          case "presence":
            setOnlineUsers(msg.data.onlineUsers);
            break;
          case "error":
            console.error("WS error:", msg.data.message);
            break;
        }
      } catch (e) {
        console.error("Failed to parse WS message:", e);
      }
    };

    ws.onclose = () => {
      setIsConnected(false);
      reconnectTimeoutRef.current = setTimeout(connect, 3000);
    };

    ws.onerror = () => {
      ws.close();
    };
  }, [userId]);

  useEffect(() => {
    connect();
    return () => {
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
      wsRef.current?.close();
    };
  }, [connect]);

  const joinChannel = useCallback((channelId: string) => {
    activeChannelRef.current = channelId;
    setMessages([]);
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "join_channel", channelId }));
    }
  }, []);

  const sendMessage = useCallback((channelId: string, content: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify({ type: "send_message", channelId, content }));
    }
  }, []);

  return { isConnected, messages, onlineUsers, joinChannel, sendMessage };
}
