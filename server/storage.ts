import { type User, type InsertUser, type YoutubeVideo, type InsertVideo, type VideoAnalytics, type InsertAnalytics } from "@shared/schema";
import { users, youtubeVideos, videoAnalytics } from "@shared/schema";
import { db } from "./db";
import { eq, desc, and } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User>;
  updateUserSubscription(userId: string, tier: string, status: string): Promise<User>;
  updateUserUsage(userId: string, count: number): Promise<User>;
  
  // Video operations
  getVideo(id: string): Promise<YoutubeVideo | undefined>;
  getVideoByVideoId(videoId: string): Promise<YoutubeVideo | undefined>;
  createVideo(video: InsertVideo): Promise<YoutubeVideo>;
  updateVideo(id: string, updates: Partial<YoutubeVideo>): Promise<YoutubeVideo>;
  getTrendingVideos(limit?: number): Promise<YoutubeVideo[]>;
  getRecentAnalyzedVideos(limit?: number): Promise<YoutubeVideo[]>;
  
  // Analytics operations
  createAnalytics(analytics: InsertAnalytics): Promise<VideoAnalytics>;
  getAnalyticsByUser(userId: string, limit?: number): Promise<VideoAnalytics[]>;
  getAnalyticsByVideo(videoId: string): Promise<VideoAnalytics[]>;
}

export class PostgreSQLStorage implements IStorage {
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.username, username)).limit(1);
    return result[0];
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const result = await db.insert(users).values(insertUser).returning();
    return result[0];
  }

  async updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User> {
    const result = await db.update(users)
      .set({ 
        stripeCustomerId: customerId, 
        stripeSubscriptionId: subscriptionId 
      })
      .where(eq(users.id, userId))
      .returning();
    
    if (result.length === 0) throw new Error("User not found");
    return result[0];
  }

  async updateUserSubscription(userId: string, tier: string, status: string): Promise<User> {
    const monthlyLimits = { free: 100, pro: 1000, enterprise: -1 };
    const result = await db.update(users)
      .set({
        subscriptionTier: tier,
        subscriptionStatus: status,
        monthlyLimit: monthlyLimits[tier as keyof typeof monthlyLimits] || 100,
      })
      .where(eq(users.id, userId))
      .returning();
    
    if (result.length === 0) throw new Error("User not found");
    return result[0];
  }

  async updateUserUsage(userId: string, count: number): Promise<User> {
    const result = await db.update(users)
      .set({ usageCount: count })
      .where(eq(users.id, userId))
      .returning();
    
    if (result.length === 0) throw new Error("User not found");
    return result[0];
  }

  async getVideo(id: string): Promise<YoutubeVideo | undefined> {
    const result = await db.select().from(youtubeVideos).where(eq(youtubeVideos.id, id)).limit(1);
    return result[0];
  }

  async getVideoByVideoId(videoId: string): Promise<YoutubeVideo | undefined> {
    const result = await db.select().from(youtubeVideos).where(eq(youtubeVideos.videoId, videoId)).limit(1);
    return result[0];
  }

  async createVideo(insertVideo: InsertVideo): Promise<YoutubeVideo> {
    const result = await db.insert(youtubeVideos).values({
      ...insertVideo,
      duration: insertVideo.duration || null,
      engagementRate: insertVideo.engagementRate || null,
    }).returning();
    return result[0];
  }

  async updateVideo(id: string, updates: Partial<YoutubeVideo>): Promise<YoutubeVideo> {
    const result = await db.update(youtubeVideos)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(youtubeVideos.id, id))
      .returning();
    
    if (result.length === 0) throw new Error("Video not found");
    return result[0];
  }

  async getTrendingVideos(limit = 50): Promise<YoutubeVideo[]> {
    return await db.select().from(youtubeVideos)
      .orderBy(desc(youtubeVideos.viralScore))
      .limit(limit);
  }

  async getRecentAnalyzedVideos(limit = 20): Promise<YoutubeVideo[]> {
    return await db.select().from(youtubeVideos)
      .where(eq(youtubeVideos.isAnalyzed, true))
      .orderBy(desc(youtubeVideos.updatedAt))
      .limit(limit);
  }

  async createAnalytics(insertAnalytics: InsertAnalytics): Promise<VideoAnalytics> {
    const result = await db.insert(videoAnalytics).values({
      ...insertAnalytics,
      patterns: insertAnalytics.patterns || null,
      insights: insertAnalytics.insights || null,
      competitorData: insertAnalytics.competitorData || null,
      hashtagPerformance: insertAnalytics.hashtagPerformance || null,
    }).returning();
    return result[0];
  }

  async getAnalyticsByUser(userId: string, limit = 50): Promise<VideoAnalytics[]> {
    return await db.select().from(videoAnalytics)
      .where(eq(videoAnalytics.userId, userId))
      .orderBy(desc(videoAnalytics.createdAt))
      .limit(limit);
  }

  async getAnalyticsByVideo(videoId: string): Promise<VideoAnalytics[]> {
    return await db.select().from(videoAnalytics)
      .where(eq(videoAnalytics.videoId, videoId));
  }
}

export const storage = new PostgreSQLStorage();
