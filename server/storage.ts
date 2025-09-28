import { type User, type InsertUser, type YoutubeVideo, type InsertVideo, type VideoAnalytics, type InsertAnalytics } from "@shared/schema";
import { randomUUID } from "crypto";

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

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private videos: Map<string, YoutubeVideo>;
  private analytics: Map<string, VideoAnalytics>;

  constructor() {
    this.users = new Map();
    this.videos = new Map();
    this.analytics = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.email === email);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(user => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = {
      ...insertUser,
      id,
      stripeCustomerId: null,
      stripeSubscriptionId: null,
      subscriptionTier: "free",
      subscriptionStatus: "active",
      usageCount: 0,
      monthlyLimit: 100,
      createdAt: new Date(),
    };
    this.users.set(id, user);
    return user;
  }

  async updateUserStripeInfo(userId: string, customerId: string, subscriptionId: string): Promise<User> {
    const user = this.users.get(userId);
    if (!user) throw new Error("User not found");
    
    const updatedUser = {
      ...user,
      stripeCustomerId: customerId,
      stripeSubscriptionId: subscriptionId,
    };
    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  async updateUserSubscription(userId: string, tier: string, status: string): Promise<User> {
    const user = this.users.get(userId);
    if (!user) throw new Error("User not found");
    
    const monthlyLimits = { free: 100, pro: 1000, enterprise: -1 };
    const updatedUser = {
      ...user,
      subscriptionTier: tier,
      subscriptionStatus: status,
      monthlyLimit: monthlyLimits[tier as keyof typeof monthlyLimits] || 100,
    };
    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  async updateUserUsage(userId: string, count: number): Promise<User> {
    const user = this.users.get(userId);
    if (!user) throw new Error("User not found");
    
    const updatedUser = { ...user, usageCount: count };
    this.users.set(userId, updatedUser);
    return updatedUser;
  }

  async getVideo(id: string): Promise<YoutubeVideo | undefined> {
    return this.videos.get(id);
  }

  async getVideoByVideoId(videoId: string): Promise<YoutubeVideo | undefined> {
    return Array.from(this.videos.values()).find(video => video.videoId === videoId);
  }

  async createVideo(insertVideo: InsertVideo): Promise<YoutubeVideo> {
    const id = randomUUID();
    const video: YoutubeVideo = {
      ...insertVideo,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.videos.set(id, video);
    return video;
  }

  async updateVideo(id: string, updates: Partial<YoutubeVideo>): Promise<YoutubeVideo> {
    const video = this.videos.get(id);
    if (!video) throw new Error("Video not found");
    
    const updatedVideo = { ...video, ...updates, updatedAt: new Date() };
    this.videos.set(id, updatedVideo);
    return updatedVideo;
  }

  async getTrendingVideos(limit = 50): Promise<YoutubeVideo[]> {
    return Array.from(this.videos.values())
      .sort((a, b) => b.viralScore - a.viralScore)
      .slice(0, limit);
  }

  async getRecentAnalyzedVideos(limit = 20): Promise<YoutubeVideo[]> {
    return Array.from(this.videos.values())
      .filter(video => video.isAnalyzed)
      .sort((a, b) => new Date(b.updatedAt!).getTime() - new Date(a.updatedAt!).getTime())
      .slice(0, limit);
  }

  async createAnalytics(insertAnalytics: InsertAnalytics): Promise<VideoAnalytics> {
    const id = randomUUID();
    const analytics: VideoAnalytics = {
      ...insertAnalytics,
      id,
      createdAt: new Date(),
    };
    this.analytics.set(id, analytics);
    return analytics;
  }

  async getAnalyticsByUser(userId: string, limit = 50): Promise<VideoAnalytics[]> {
    return Array.from(this.analytics.values())
      .filter(analytics => analytics.userId === userId)
      .sort((a, b) => new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime())
      .slice(0, limit);
  }

  async getAnalyticsByVideo(videoId: string): Promise<VideoAnalytics[]> {
    return Array.from(this.analytics.values())
      .filter(analytics => analytics.videoId === videoId);
  }
}

export const storage = new MemStorage();
