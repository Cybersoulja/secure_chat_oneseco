import {
  channels,
  channelMembers,
  messages,
  type Channel,
  type InsertChannel,
  type Message,
  type InsertMessage,
  type ChannelMember,
} from "@shared/schema";
import { type User, type UpsertUser } from "@shared/models/auth";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  getChannels(): Promise<Channel[]>;
  getChannel(id: string): Promise<Channel | undefined>;
  createChannel(channel: InsertChannel & { createdBy: string }): Promise<Channel>;
  getChannelMembers(channelId: string): Promise<ChannelMember[]>;
  addChannelMember(channelId: string, userId: string): Promise<ChannelMember>;
  isChannelMember(channelId: string, userId: string): Promise<boolean>;
  getMessages(channelId: string, limit?: number): Promise<Message[]>;
  createMessage(message: { channelId: string; userId: string; content: string }): Promise<Message>;
}

export class DatabaseStorage implements IStorage {
  async getChannels(): Promise<Channel[]> {
    return db.select().from(channels).orderBy(channels.createdAt);
  }

  async getChannel(id: string): Promise<Channel | undefined> {
    const [channel] = await db.select().from(channels).where(eq(channels.id, id));
    return channel;
  }

  async createChannel(data: InsertChannel & { createdBy: string }): Promise<Channel> {
    const [channel] = await db.insert(channels).values(data).returning();
    return channel;
  }

  async getChannelMembers(channelId: string): Promise<ChannelMember[]> {
    return db.select().from(channelMembers).where(eq(channelMembers.channelId, channelId));
  }

  async addChannelMember(channelId: string, userId: string): Promise<ChannelMember> {
    const [member] = await db
      .insert(channelMembers)
      .values({ channelId, userId })
      .returning();
    return member;
  }

  async isChannelMember(channelId: string, userId: string): Promise<boolean> {
    const [member] = await db
      .select()
      .from(channelMembers)
      .where(and(eq(channelMembers.channelId, channelId), eq(channelMembers.userId, userId)));
    return !!member;
  }

  async getMessages(channelId: string, limit = 100): Promise<Message[]> {
    const msgs = await db
      .select()
      .from(messages)
      .where(eq(messages.channelId, channelId))
      .orderBy(desc(messages.createdAt))
      .limit(limit);
    return msgs.reverse();
  }

  async createMessage(data: { channelId: string; userId: string; content: string }): Promise<Message> {
    const [message] = await db.insert(messages).values(data).returning();
    return message;
  }
}

export const storage = new DatabaseStorage();
