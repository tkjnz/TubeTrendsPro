import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { users, youtubeVideos, videoAnalytics } from "@shared/schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is required");
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === "production",
});

export const db = drizzle(pool, {
  schema: { users, youtubeVideos, videoAnalytics },
});

export { pool };