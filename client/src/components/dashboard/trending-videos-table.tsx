import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Eye, Heart, MessageCircle, ExternalLink } from "lucide-react";

interface Video {
  id: string;
  videoId: string;
  title: string;
  channelTitle: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  engagementRate: number;
  viralScore: number;
  thumbnailUrl?: string;
  publishedAt: string;
  updatedAt?: string;
}

interface TrendingVideosTableProps {
  videos: Video[];
  isLoading: boolean;
  title?: string;
}

export default function TrendingVideosTable({ videos, isLoading, title = "Trending Videos" }: TrendingVideosTableProps) {
  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const getViralScoreColor = (score: number) => {
    if (score >= 80) return "bg-chart-2/20 text-chart-2";
    if (score >= 60) return "bg-chart-3/20 text-chart-3";
    if (score >= 40) return "bg-primary/20 text-primary";
    return "bg-muted text-muted-foreground";
  };

  const getTimeAgo = (date: string) => {
    const now = new Date();
    const past = new Date(date);
    const diffInHours = Math.floor((now.getTime() - past.getTime()) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return "Less than 1 hour ago";
    if (diffInHours < 24) return `${diffInHours} hour${diffInHours === 1 ? '' : 's'} ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays} day${diffInDays === 1 ? '' : 's'} ago`;
    
    const diffInWeeks = Math.floor(diffInDays / 7);
    return `${diffInWeeks} week${diffInWeeks === 1 ? '' : 's'} ago`;
  };

  if (isLoading) {
    return (
      <Card data-testid="card-videos-loading">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="flex items-center space-x-4">
                <Skeleton className="w-16 h-12 rounded" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-3 w-1/2" />
                </div>
                <Skeleton className="h-4 w-16" />
                <Skeleton className="h-4 w-12" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-trending-videos">
      <CardHeader>
        <div className="flex justify-between items-center">
          <CardTitle>{title}</CardTitle>
          <Button variant="link" className="text-primary text-sm" data-testid="button-view-all">
            View All
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {videos.length === 0 ? (
          <div className="text-center py-8" data-testid="empty-state-videos">
            <p className="text-muted-foreground">No videos analyzed yet.</p>
            <p className="text-sm text-muted-foreground mt-2">
              Start by analyzing some YouTube Shorts to see trending content.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-border">
                  <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Video</th>
                  <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Views</th>
                  <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Engagement</th>
                  <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Score</th>
                  <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Analyzed</th>
                  <th className="text-left py-3 px-2 text-sm font-medium text-muted-foreground">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {videos.map((video, index) => (
                  <tr key={video.id} data-testid={`video-row-${index}`}>
                    <td className="py-3 px-2">
                      <div className="flex items-center space-x-3">
                        <div className="relative">
                          {video.thumbnailUrl ? (
                            <img 
                              src={video.thumbnailUrl} 
                              alt={`${video.title} thumbnail`}
                              className="w-16 h-12 rounded object-cover"
                              data-testid={`video-thumbnail-${index}`}
                            />
                          ) : (
                            <div className="w-16 h-12 rounded bg-muted flex items-center justify-center">
                              <Eye className="h-4 w-4 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="font-medium text-sm truncate max-w-xs" title={video.title}>
                            {video.title}
                          </p>
                          <p className="text-xs text-muted-foreground truncate">
                            {video.channelTitle}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-sm" data-testid={`video-views-${index}`}>
                      <div className="flex items-center space-x-1">
                        <Eye className="h-3 w-3 text-muted-foreground" />
                        <span>{formatNumber(video.viewCount)}</span>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-sm" data-testid={`video-engagement-${index}`}>
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center space-x-1">
                          <Heart className="h-3 w-3 text-chart-5" />
                          <span className="text-xs">{formatNumber(video.likeCount)}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <MessageCircle className="h-3 w-3 text-chart-3" />
                          <span className="text-xs">{formatNumber(video.commentCount)}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <Badge 
                        className={`${getViralScoreColor(video.viralScore)} px-2 py-1 text-xs font-medium`}
                        data-testid={`video-score-${index}`}
                      >
                        {video.viralScore}
                      </Badge>
                    </td>
                    <td className="py-3 px-2 text-xs text-muted-foreground" data-testid={`video-time-${index}`}>
                      {getTimeAgo(video.updatedAt || video.publishedAt)}
                    </td>
                    <td className="py-3 px-2">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => window.open(`https://youtube.com/watch?v=${video.videoId}`, '_blank')}
                        data-testid={`button-view-video-${index}`}
                      >
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
