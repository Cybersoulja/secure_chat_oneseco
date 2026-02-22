import { db } from "./db";
import { channels } from "@shared/schema";
import { sql } from "drizzle-orm";

export async function seedDatabase() {
  try {
    const existing = await db.select().from(channels).limit(1);
    if (existing.length > 0) return;

    const systemUserId = "system";

    await db.insert(channels).values([
      {
        name: "general",
        description: "General chat for everyone",
        isPrivate: false,
        createdBy: systemUserId,
      },
      {
        name: "random",
        description: "Off-topic conversations and fun stuff",
        isPrivate: false,
        createdBy: systemUserId,
      },
      {
        name: "ideas",
        description: "Share and discuss new ideas",
        isPrivate: false,
        createdBy: systemUserId,
      },
    ]);

    console.log("Database seeded with default channels");
  } catch (error) {
    console.error("Error seeding database:", error);
  }
}
