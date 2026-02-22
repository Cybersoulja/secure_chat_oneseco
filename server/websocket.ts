import { WebSocketServer, WebSocket } from "ws";
import type { Server } from "http";
import type { IncomingMessage } from "http";
import { storage } from "./storage";
import { authStorage } from "./replit_integrations/auth";
import { getSession } from "./replit_integrations/auth/replitAuth";
import type { Express } from "express";

interface ConnectedClient {
  ws: WebSocket;
  userId: string;
  userName: string;
  userImage: string | null;
  currentChannelId: string | null;
}

const clients = new Map<WebSocket, ConnectedClient>();

function broadcastPresence() {
  const onlineUsers = Array.from(new Set(
    Array.from(clients.values()).map((c) => JSON.stringify({ id: c.userId, name: c.userName }))
  )).map((s) => JSON.parse(s));

  const msg = JSON.stringify({ type: "presence", data: { onlineUsers } });
  clients.forEach((_, ws) => {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(msg);
    }
  });
}

function broadcastToChannel(channelId: string, message: any, excludeWs?: WebSocket) {
  const msg = JSON.stringify(message);
  clients.forEach((client, ws) => {
    if (ws.readyState === WebSocket.OPEN && client.currentChannelId === channelId && ws !== excludeWs) {
      ws.send(msg);
    }
  });
}

export function setupWebSocket(httpServer: Server, app: Express) {
  const wss = new WebSocketServer({ server: httpServer, path: "/ws" });

  const sessionParser = getSession();

  wss.on("connection", async (ws: WebSocket, req: IncomingMessage) => {
    let userId: string | null = null;

    try {
      await new Promise<void>((resolve, reject) => {
        sessionParser(req as any, {} as any, (err: any) => {
          if (err) reject(err);
          else resolve();
        });
      });

      const session = (req as any).session;
      if (!session?.passport?.user?.claims?.sub) {
        ws.close(4001, "Unauthorized");
        return;
      }

      userId = session.passport.user.claims.sub;
    } catch {
      ws.close(4001, "Unauthorized");
      return;
    }

    const user = await authStorage.getUser(userId!);
    if (!user) {
      ws.close(4001, "User not found");
      return;
    }

    const client: ConnectedClient = {
      ws,
      userId: user.id,
      userName: `${user.firstName || ""} ${user.lastName || ""}`.trim() || user.email || "Anonymous",
      userImage: user.profileImageUrl || null,
      currentChannelId: null,
    };

    clients.set(ws, client);
    broadcastPresence();

    ws.on("message", async (raw) => {
      try {
        const data = JSON.parse(raw.toString());

        switch (data.type) {
          case "join_channel": {
            const channelId = data.channelId;
            const channel = await storage.getChannel(channelId);
            if (!channel) {
              ws.send(JSON.stringify({ type: "error", data: { message: "Channel not found" } }));
              return;
            }

            const isMember = await storage.isChannelMember(channelId, client.userId);
            if (!isMember) {
              await storage.addChannelMember(channelId, client.userId);
            }

            client.currentChannelId = channelId;

            const msgs = await storage.getMessages(channelId);
            const userCache = new Map<string, any>();

            const enriched = await Promise.all(
              msgs.map(async (m) => {
                if (!userCache.has(m.userId)) {
                  const u = await authStorage.getUser(m.userId);
                  userCache.set(m.userId, u);
                }
                const u = userCache.get(m.userId);
                return {
                  id: m.id,
                  content: m.content,
                  userId: m.userId,
                  userName: u ? `${u.firstName || ""} ${u.lastName || ""}`.trim() || u.email || "Anonymous" : "Unknown",
                  userImage: u?.profileImageUrl || null,
                  createdAt: m.createdAt.toISOString(),
                };
              })
            );

            ws.send(JSON.stringify({ type: "history", data: enriched }));
            break;
          }

          case "send_message": {
            const { channelId, content } = data;
            if (!channelId || !content?.trim()) return;

            const msg = await storage.createMessage({
              channelId,
              userId: client.userId,
              content: content.trim(),
            });

            const chatMsg = {
              id: msg.id,
              content: msg.content,
              userId: msg.userId,
              userName: client.userName,
              userImage: client.userImage,
              createdAt: msg.createdAt.toISOString(),
            };

            const wsMsg = { type: "message", data: chatMsg };
            ws.send(JSON.stringify(wsMsg));
            broadcastToChannel(channelId, wsMsg, ws);
            break;
          }
        }
      } catch (e) {
        console.error("WS message error:", e);
      }
    });

    ws.on("close", () => {
      clients.delete(ws);
      broadcastPresence();
    });
  });

  return wss;
}
