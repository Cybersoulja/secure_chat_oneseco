import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { setupWebSocket } from "./websocket";
import { insertChannelSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await setupAuth(app);
  registerAuthRoutes(app);

  setupWebSocket(httpServer, app);

  app.get("/api/channels", isAuthenticated, async (req, res) => {
    try {
      const channels = await storage.getChannels();
      res.json(channels);
    } catch (error) {
      console.error("Error fetching channels:", error);
      res.status(500).json({ message: "Failed to fetch channels" });
    }
  });

  app.post("/api/channels", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const parsed = insertChannelSchema.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ message: "Invalid channel data" });
      }

      const channel = await storage.createChannel({
        ...parsed.data,
        createdBy: userId,
      });

      await storage.addChannelMember(channel.id, userId);

      res.status(201).json(channel);
    } catch (error) {
      console.error("Error creating channel:", error);
      res.status(500).json({ message: "Failed to create channel" });
    }
  });

  app.get("/api/channels/:id/members", isAuthenticated, async (req, res) => {
    try {
      const members = await storage.getChannelMembers(req.params.id);
      res.json(members);
    } catch (error) {
      console.error("Error fetching members:", error);
      res.status(500).json({ message: "Failed to fetch members" });
    }
  });

  return httpServer;
}
