class AirtableService {
  private apiKey: string;
  private baseId: string;

  constructor() {
    this.apiKey = process.env.AIRTABLE_API_KEY || process.env.AIRTABLE_ACCESS_TOKEN || "";
    this.baseId = process.env.AIRTABLE_BASE_ID || "";
    
    if (!this.apiKey || !this.baseId) {
      console.warn("Airtable credentials not found. Airtable sync will be disabled.");
    }
  }

  async syncVideo(video: any): Promise<void> {
    if (!this.apiKey || !this.baseId) {
      console.log("Airtable not configured, skipping video sync");
      return;
    }

    try {
      const response = await fetch(`https://api.airtable.com/v0/${this.baseId}/Videos`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fields: {
            'Video ID': video.videoId,
            'Title': video.title,
            'Channel': video.channelTitle,
            'Views': video.viewCount,
            'Likes': video.likeCount,
            'Comments': video.commentCount,
            'Engagement Rate': video.engagementRate,
            'Viral Score': video.viralScore,
            'Published At': video.publishedAt.toISOString(),
            'Hashtags': video.hashtags?.join(', ') || '',
            'Thumbnail URL': video.thumbnailUrl,
            'Is Analyzed': video.isAnalyzed,
          },
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        console.error('Airtable sync error:', error);
        return;
      }

      console.log(`Video ${video.videoId} synced to Airtable successfully`);
    } catch (error) {
      console.error('Error syncing video to Airtable:', error);
    }
  }

  async syncAnalytics(analytics: any): Promise<void> {
    if (!this.apiKey || !this.baseId) {
      console.log("Airtable not configured, skipping analytics sync");
      return;
    }

    try {
      const response = await fetch(`https://api.airtable.com/v0/${this.baseId}/Analytics`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          fields: {
            'Analytics ID': analytics.id,
            'Video ID': analytics.videoId,
            'User ID': analytics.userId,
            'Patterns': JSON.stringify(analytics.patterns),
            'Insights': JSON.stringify(analytics.insights),
            'Recommendations': analytics.recommendations?.join(', ') || '',
            'Created At': analytics.createdAt.toISOString(),
          },
        }),
      });

      if (!response.ok) {
        const error = await response.text();
        console.error('Airtable analytics sync error:', error);
        return;
      }

      console.log(`Analytics ${analytics.id} synced to Airtable successfully`);
    } catch (error) {
      console.error('Error syncing analytics to Airtable:', error);
    }
  }

  async getVideoInsights(videoId: string): Promise<any> {
    if (!this.apiKey || !this.baseId) {
      return null;
    }

    try {
      const response = await fetch(
        `https://api.airtable.com/v0/${this.baseId}/Videos?filterByFormula={Video ID}="${videoId}"`,
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
          },
        }
      );

      if (!response.ok) {
        return null;
      }

      const data = await response.json();
      return data.records[0] || null;
    } catch (error) {
      console.error('Error fetching video insights from Airtable:', error);
      return null;
    }
  }
}

export const airtableService = new AirtableService();
