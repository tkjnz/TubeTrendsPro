export interface YouTubeVideoData {
  videoId: string;
  title: string;
  description: string | null;
  channelId: string;
  channelTitle: string;
  publishedAt: Date;
  duration: string | null;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  engagementRate: number | null;
  hashtags: string[] | null;
  categories: string[] | null;
  thumbnailUrl: string | null;
  viralScore: number;
  isAnalyzed: boolean;
  analysisData: any | null;
}

class YouTubeService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.YOUTUBE_API_KEY || process.env.YOUTUBE_DATA_API_KEY || "";
    if (!this.apiKey) {
      console.warn("YouTube API key not found. YouTube functionality will be limited.");
    }
  }

  async getTrendingShorts(): Promise<YouTubeVideoData[]> {
    if (!this.apiKey) {
      throw new Error("YouTube API key not configured");
    }

    try {
      // Get trending videos from YouTube Data API
      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&chart=mostPopular&videoCategoryId=0&maxResults=50&key=${this.apiKey}`
      );

      if (!response.ok) {
        throw new Error(`YouTube API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Filter for Shorts (duration <= 60 seconds)
      const shorts = data.items?.filter((item: any) => {
        const duration = item.contentDetails?.duration;
        return this.isDurationShort(duration);
      }) || [];

      return shorts.map((item: any) => this.transformVideoData(item));
    } catch (error) {
      console.error("Error fetching trending shorts:", error);
      throw new Error("Failed to fetch trending videos from YouTube");
    }
  }

  async getVideoDetails(videoId: string): Promise<YouTubeVideoData> {
    if (!this.apiKey) {
      throw new Error("YouTube API key not configured");
    }

    try {
      const response = await fetch(
        `https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics,contentDetails&id=${videoId}&key=${this.apiKey}`
      );

      if (!response.ok) {
        throw new Error(`YouTube API error: ${response.statusText}`);
      }

      const data = await response.json();
      
      if (!data.items?.length) {
        throw new Error("Video not found");
      }

      return this.transformVideoData(data.items[0]);
    } catch (error) {
      console.error("Error fetching video details:", error);
      throw new Error("Failed to fetch video details from YouTube");
    }
  }

  async analyzeVideoPatterns(video: any): Promise<any> {
    // AI-powered pattern analysis (simplified version)
    const patterns = this.extractPatterns(video);
    const insights = this.generateInsights(video, patterns);
    const recommendations = this.generateRecommendations(patterns, insights);
    const viralScore = this.calculateViralScore(video);
    
    return {
      patterns,
      insights,
      recommendations,
      viralScore,
      competitorData: await this.getCompetitorData(video.channelId),
      hashtagPerformance: this.analyzeHashtagPerformance(video.hashtags),
    };
  }

  private isDurationShort(duration: string): boolean {
    if (!duration) return false;
    
    // Parse ISO 8601 duration (PT1M30S = 1 minute 30 seconds)
    const match = duration.match(/PT(?:(\d+)M)?(?:(\d+)S)?/);
    if (!match) return false;
    
    const minutes = parseInt(match[1] || "0");
    const seconds = parseInt(match[2] || "0");
    const totalSeconds = minutes * 60 + seconds;
    
    return totalSeconds <= 60; // YouTube Shorts are max 60 seconds
  }

  private transformVideoData(item: any): YouTubeVideoData {
    const snippet = item.snippet;
    const statistics = item.statistics;
    
    const viewCount = parseInt(statistics?.viewCount || "0");
    const likeCount = parseInt(statistics?.likeCount || "0");
    const commentCount = parseInt(statistics?.commentCount || "0");
    
    const engagementRate = viewCount > 0 
      ? ((likeCount + commentCount) / viewCount) * 100 
      : 0;

    // Extract hashtags from description
    const hashtags = this.extractHashtags(snippet?.description || "");
    
    return {
      videoId: item.id,
      title: snippet?.title || "",
      description: snippet?.description || null,
      channelId: snippet?.channelId || "",
      channelTitle: snippet?.channelTitle || "",
      publishedAt: new Date(snippet?.publishedAt || Date.now()),
      duration: item.contentDetails?.duration || null,
      viewCount,
      likeCount,
      commentCount,
      engagementRate: parseFloat(engagementRate.toFixed(2)),
      hashtags,
      categories: snippet?.tags || null,
      thumbnailUrl: snippet?.thumbnails?.medium?.url || null,
      viralScore: this.calculateViralScore({ viewCount, likeCount, commentCount, engagementRate }),
      isAnalyzed: false,
      analysisData: null,
    };
  }

  private extractHashtags(text: string): string[] {
    const hashtagRegex = /#[\w\u0590-\u05ff]+/g;
    const matches = text.match(hashtagRegex);
    return matches ? matches.map(tag => tag.toLowerCase()) : [];
  }

  private calculateViralScore(video: any): number {
    const { viewCount, likeCount, commentCount, engagementRate } = video;
    
    // Weighted scoring algorithm
    const viewScore = Math.min(viewCount / 1000000, 1) * 40; // Max 40 points for views
    const engagementScore = Math.min(engagementRate / 10, 1) * 30; // Max 30 points for engagement
    const likeScore = Math.min(likeCount / 100000, 1) * 20; // Max 20 points for likes
    const commentScore = Math.min(commentCount / 10000, 1) * 10; // Max 10 points for comments
    
    return Math.round(viewScore + engagementScore + likeScore + commentScore);
  }

  private extractPatterns(video: any): any {
    return {
      titleLength: video.title?.length || 0,
      hashtagCount: video.hashtags?.length || 0,
      timeOfPosting: new Date(video.publishedAt).getHours(),
      engagementVelocity: video.engagementRate,
      contentThemes: this.identifyContentThemes(video.title, video.description),
    };
  }

  private generateInsights(video: any, patterns: any): any {
    return {
      performanceCategory: this.categorizePerformance(video.viralScore),
      bestPractices: this.identifyBestPractices(patterns),
      audienceEngagement: this.analyzeAudienceEngagement(video),
      contentOptimization: this.suggestContentOptimization(patterns),
    };
  }

  private generateRecommendations(patterns: any, insights: any): string[] {
    const recommendations = [];
    
    if (patterns.titleLength < 30) {
      recommendations.push("Consider making your title more descriptive (30-60 characters optimal)");
    }
    
    if (patterns.hashtagCount < 3) {
      recommendations.push("Add more relevant hashtags to increase discoverability");
    }
    
    if (insights.performanceCategory === "low") {
      recommendations.push("Try posting during peak engagement hours (6-9 PM)");
    }
    
    return recommendations;
  }

  private async getCompetitorData(channelId: string): Promise<any> {
    // Simplified competitor analysis
    return {
      similarChannels: [],
      avgPerformance: {},
      competitiveGaps: [],
    };
  }

  private analyzeHashtagPerformance(hashtags: string[] | null): any {
    if (!hashtags) return {};
    
    // Simplified hashtag performance analysis
    return hashtags.reduce((acc, tag) => {
      acc[tag] = {
        usage: Math.floor(Math.random() * 1000000), // Mock usage data
        trend: Math.random() > 0.5 ? "rising" : "stable",
      };
      return acc;
    }, {} as Record<string, any>);
  }

  private identifyContentThemes(title: string, description: string): string[] {
    const commonThemes = ["dance", "comedy", "diy", "food", "travel", "fitness", "beauty", "gaming"];
    const text = `${title} ${description}`.toLowerCase();
    
    return commonThemes.filter(theme => text.includes(theme));
  }

  private categorizePerformance(viralScore: number): string {
    if (viralScore >= 80) return "high";
    if (viralScore >= 50) return "medium";
    return "low";
  }

  private identifyBestPractices(patterns: any): string[] {
    const practices = [];
    
    if (patterns.titleLength >= 30 && patterns.titleLength <= 60) {
      practices.push("Optimal title length");
    }
    
    if (patterns.hashtagCount >= 3) {
      practices.push("Good hashtag usage");
    }
    
    return practices;
  }

  private analyzeAudienceEngagement(video: any): any {
    return {
      engagementRate: video.engagementRate,
      commentToViewRatio: video.commentCount / Math.max(video.viewCount, 1),
      likeToViewRatio: video.likeCount / Math.max(video.viewCount, 1),
    };
  }

  private suggestContentOptimization(patterns: any): string[] {
    const suggestions = [];
    
    if (patterns.contentThemes.length === 0) {
      suggestions.push("Consider focusing on trending content themes");
    }
    
    if (patterns.timeOfPosting < 18 || patterns.timeOfPosting > 21) {
      suggestions.push("Try posting during peak hours (6-9 PM)");
    }
    
    return suggestions;
  }
}

export const youtubeService = new YouTubeService();
