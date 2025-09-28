import type { Express } from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { insertUserSchema } from "@shared/schema";
import { youtubeService } from "./services/youtube";
import { airtableService } from "./services/airtable";
import { authService } from "./services/auth";
import bcrypt from "bcrypt";
import session from "express-session";

declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('Missing required Stripe secret: STRIPE_SECRET_KEY');
}

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: "2025-08-27.basil",
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Session configuration
  app.use(session({
    secret: process.env.SESSION_SECRET || 'fallback-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 }, // 24 hours
  }));

  // Auth middleware
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.session?.userId) {
      return res.status(401).json({ message: "Authentication required" });
    }
    next();
  };

  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const userData = insertUserSchema.parse(req.body);
      
      // Check if user already exists
      const existingUser = await storage.getUserByEmail(userData.email);
      if (existingUser) {
        return res.status(400).json({ message: "User already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(userData.password, 10);
      
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword,
      });

      req.session.userId = user.id;
      
      res.json({ 
        user: { 
          id: user.id, 
          email: user.email, 
          username: user.username,
          subscriptionTier: user.subscriptionTier,
          usageCount: user.usageCount,
          monthlyLimit: user.monthlyLimit
        } 
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    try {
      const { email, password } = req.body;
      
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      const isValid = await bcrypt.compare(password, user.password);
      if (!isValid) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      req.session.userId = user.id;
      
      res.json({ 
        user: { 
          id: user.id, 
          email: user.email, 
          username: user.username,
          subscriptionTier: user.subscriptionTier,
          usageCount: user.usageCount,
          monthlyLimit: user.monthlyLimit
        } 
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  app.post("/api/auth/logout", (req: any, res) => {
    req.session.destroy((err: any) => {
      if (err) {
        return res.status(500).json({ message: "Could not log out" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", requireAuth, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json({ 
        user: { 
          id: user.id, 
          email: user.email, 
          username: user.username,
          subscriptionTier: user.subscriptionTier,
          usageCount: user.usageCount,
          monthlyLimit: user.monthlyLimit
        } 
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Subscription routes
  app.post('/api/create-subscription', requireAuth, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { priceId } = req.body;

      if (user.stripeSubscriptionId) {
        const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
        return res.json({
          subscriptionId: subscription.id,
          clientSecret: (subscription.latest_invoice as any)?.payment_intent?.client_secret,
        });
      }

      let customerId = user.stripeCustomerId;
      
      if (!customerId) {
        const customer = await stripe.customers.create({
          email: user.email,
          name: user.username,
        });
        customerId = customer.id;
      }

      const subscription = await stripe.subscriptions.create({
        customer: customerId,
        items: [{ price: priceId }],
        payment_behavior: 'default_incomplete',
        expand: ['latest_invoice.payment_intent'],
      });

      await storage.updateUserStripeInfo(user.id, customerId, subscription.id);

      res.json({
        subscriptionId: subscription.id,
        clientSecret: (subscription.latest_invoice as any)?.payment_intent?.client_secret,
      });
    } catch (error: any) {
      res.status(400).json({ message: error.message });
    }
  });

  // YouTube API routes
  app.get("/api/trending-videos", requireAuth, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Check usage limits
      if (user.monthlyLimit !== -1 && user.usageCount >= user.monthlyLimit) {
        return res.status(429).json({ message: "Monthly usage limit exceeded" });
      }

      const videos = await youtubeService.getTrendingShorts();
      
      // Store videos in our database and sync to Airtable
      for (const videoData of videos) {
        let video = await storage.getVideoByVideoId(videoData.videoId);
        if (!video) {
          video = await storage.createVideo(videoData);
        }
        
        // Sync to Airtable
        await airtableService.syncVideo(video);
      }

      // Update user usage
      await storage.updateUserUsage(user.id, user.usageCount + 1);

      const trendingVideos = await storage.getTrendingVideos(20);
      res.json({ videos: trendingVideos });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/analyze-video", requireAuth, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Check usage limits
      if (user.monthlyLimit !== -1 && user.usageCount >= user.monthlyLimit) {
        return res.status(429).json({ message: "Monthly usage limit exceeded" });
      }

      const { videoId } = req.body;
      
      // Get video details from YouTube
      const videoData = await youtubeService.getVideoDetails(videoId);
      
      // Store or update video
      let video = await storage.getVideoByVideoId(videoId);
      if (!video) {
        video = await storage.createVideo(videoData);
      }

      // Perform AI analysis
      const analysisData = await youtubeService.analyzeVideoPatterns(video);
      
      // Update video with analysis
      video = await storage.updateVideo(video.id, {
        isAnalyzed: true,
        analysisData,
        viralScore: analysisData.viralScore || 0,
      });

      // Create analytics record
      const analytics = await storage.createAnalytics({
        videoId: video.id,
        userId: user.id,
        patterns: analysisData.patterns,
        insights: analysisData.insights,
        recommendations: analysisData.recommendations || [],
        competitorData: analysisData.competitorData,
        hashtagPerformance: analysisData.hashtagPerformance,
      });

      // Sync to Airtable
      await airtableService.syncAnalytics(analytics);

      // Update user usage
      await storage.updateUserUsage(user.id, user.usageCount + 1);

      res.json({ video, analytics });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  app.get("/api/dashboard-stats", requireAuth, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.session.userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const userAnalytics = await storage.getAnalyticsByUser(user.id, 100);
      const recentVideos = await storage.getRecentAnalyzedVideos(10);
      const trendingVideos = await storage.getTrendingVideos(10);

      // Calculate stats
      const totalAnalyzed = userAnalytics.length;
      const avgViews = recentVideos.reduce((sum, v) => sum + v.viewCount, 0) / Math.max(recentVideos.length, 1);
      const avgEngagement = recentVideos.reduce((sum, v) => sum + (parseFloat(v.engagementRate?.toString() || "0")), 0) / Math.max(recentVideos.length, 1);
      const avgViralScore = recentVideos.reduce((sum, v) => sum + v.viralScore, 0) / Math.max(recentVideos.length, 1);

      // Top hashtags analysis
      const hashtagCounts: Record<string, number> = {};
      recentVideos.forEach(video => {
        video.hashtags?.forEach(tag => {
          hashtagCounts[tag] = (hashtagCounts[tag] || 0) + 1;
        });
      });

      const topHashtags = Object.entries(hashtagCounts)
        .sort(([,a], [,b]) => b - a)
        .slice(0, 5)
        .map(([tag, count]) => ({ tag, count }));

      res.json({
        stats: {
          videosAnalyzed: totalAnalyzed,
          avgViews: Math.round(avgViews),
          avgEngagement: parseFloat(avgEngagement.toFixed(1)),
          avgViralScore: Math.round(avgViralScore),
          usageCount: user.usageCount,
          monthlyLimit: user.monthlyLimit,
          subscriptionTier: user.subscriptionTier,
        },
        recentVideos: recentVideos.slice(0, 5),
        topHashtags,
        trendingVideos: trendingVideos.slice(0, 5),
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
