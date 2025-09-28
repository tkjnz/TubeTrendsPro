import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, decimal, boolean, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  subscriptionTier: text("subscription_tier").notNull().default("free"), // free, pro, enterprise
  subscriptionStatus: text("subscription_status").default("active"), // active, cancelled, expired
  usageCount: integer("usage_count").notNull().default(0),
  monthlyLimit: integer("monthly_limit").notNull().default(100),
  createdAt: timestamp("created_at").defaultNow(),
});

export const youtubeVideos = pgTable("youtube_videos", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoId: text("video_id").notNull().unique(),
  title: text("title").notNull(),
  description: text("description"),
  channelId: text("channel_id").notNull(),
  channelTitle: text("channel_title").notNull(),
  publishedAt: timestamp("published_at").notNull(),
  duration: text("duration"),
  viewCount: integer("view_count").notNull().default(0),
  likeCount: integer("like_count").notNull().default(0),
  commentCount: integer("comment_count").notNull().default(0),
  engagementRate: decimal("engagement_rate", { precision: 5, scale: 2 }).$type<number>(),
  hashtags: text("hashtags").array(),
  categories: text("categories").array(),
  thumbnailUrl: text("thumbnail_url"),
  viralScore: integer("viral_score").notNull().default(0),
  isAnalyzed: boolean("is_analyzed").notNull().default(false),
  analysisData: jsonb("analysis_data"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const videoAnalytics = pgTable("video_analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  videoId: text("video_id").notNull().references(() => youtubeVideos.id),
  userId: text("user_id").notNull().references(() => users.id),
  patterns: jsonb("patterns"),
  insights: jsonb("insights"),
  recommendations: text("recommendations").array(),
  competitorData: jsonb("competitor_data"),
  hashtagPerformance: jsonb("hashtag_performance"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  email: true,
  username: true,
  password: true,
});

export const insertVideoSchema = createInsertSchema(youtubeVideos).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertAnalyticsSchema = createInsertSchema(videoAnalytics).omit({
  id: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type InsertVideo = z.infer<typeof insertVideoSchema>;
export type YoutubeVideo = typeof youtubeVideos.$inferSelect;
export type InsertAnalytics = z.infer<typeof insertAnalyticsSchema>;
export type VideoAnalytics = typeof videoAnalytics.$inferSelect;
