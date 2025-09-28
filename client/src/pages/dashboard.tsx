import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useEffect } from "react";
import Navbar from "@/components/navbar";
import AnalyticsOverview from "@/components/dashboard/analytics-overview";
import StatsGrid from "@/components/dashboard/stats-grid";
import TrendingVideosTable from "@/components/dashboard/trending-videos-table";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { RotateCcw, Download, TrendingUp, Play } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Dashboard() {
  const { user, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    if (!authLoading && !user) {
      setLocation("/auth");
    }
  }, [user, authLoading, setLocation]);

  const { data: dashboardData, isLoading, refetch } = useQuery({
    queryKey: ["/api/dashboard-stats"],
    enabled: !!user,
  });

  const { data: trendingVideos, isLoading: trendingLoading, refetch: refetchTrending } = useQuery({
    queryKey: ["/api/trending-videos"],
    enabled: !!user,
  });

  const handleSyncData = async () => {
    try {
      await refetchTrending();
      await refetch();
      toast({
        title: "Data Synced",
        description: "Dashboard data has been updated with the latest information.",
      });
    } catch (error) {
      toast({
        title: "Sync Failed",
        description: "Failed to sync data. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleAnalyzeVideo = async (videoUrl: string) => {
    // Extract video ID from URL
    const videoId = videoUrl.match(/(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=))([\w-]{11})/)?.[1];
    
    if (!videoId) {
      toast({
        title: "Invalid URL",
        description: "Please provide a valid YouTube video URL.",
        variant: "destructive",
      });
      return;
    }

    try {
      const response = await fetch("/api/analyze-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ videoId }),
      });

      if (!response.ok) {
        throw new Error("Failed to analyze video");
      }

      toast({
        title: "Analysis Complete",
        description: "Video has been analyzed and added to your dashboard.",
      });
      
      await refetch();
    } catch (error) {
      toast({
        title: "Analysis Failed",
        description: "Failed to analyze video. Please try again.",
        variant: "destructive",
      });
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="animate-pulse space-y-6">
            <Skeleton className="h-8 w-64" />
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <Skeleton key={i} className="h-24" />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold mb-2" data-testid="text-dashboard-title">
              Analytics Dashboard
            </h1>
            <p className="text-muted-foreground">
              Welcome back, {user.username}! Here's your YouTube Shorts performance overview.
            </p>
          </div>
          <div className="flex gap-3">
            <Button 
              onClick={handleSyncData}
              disabled={isLoading || trendingLoading}
              data-testid="button-sync-dashboard"
            >
              <RotateCcw className="mr-2 h-4 w-4" />
              Sync Data
            </Button>
            <Button variant="outline" data-testid="button-export-dashboard">
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </div>

        {/* Usage Stats */}
        <Card className="mb-8" data-testid="card-usage-stats">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Usage Overview</span>
              <span className="text-sm font-normal text-muted-foreground">
                {user.subscriptionTier?.toUpperCase()} Plan
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Monthly Usage</p>
                <p className="text-2xl font-bold" data-testid="text-usage-count">
                  {dashboardData?.stats?.usageCount || 0}
                  {dashboardData?.stats?.monthlyLimit !== -1 && (
                    <span className="text-lg text-muted-foreground">
                      /{dashboardData?.stats?.monthlyLimit}
                    </span>
                  )}
                </p>
              </div>
              {dashboardData?.stats?.monthlyLimit !== -1 && (
                <div className="w-32">
                  <div className="bg-muted rounded-full h-2">
                    <div 
                      className="bg-primary h-2 rounded-full" 
                      style={{ 
                        width: `${Math.min((dashboardData?.stats?.usageCount || 0) / dashboardData?.stats?.monthlyLimit * 100, 100)}%` 
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Stats Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
        ) : (
          <StatsGrid stats={dashboardData?.stats} />
        )}

        {/* Analytics Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <AnalyticsOverview 
            data={dashboardData} 
            isLoading={isLoading}
          />
          
          {/* Trending Hashtags */}
          <Card data-testid="card-trending-hashtags">
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="mr-2 h-5 w-5" />
                Trending Hashtags
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="space-y-3">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex justify-between">
                      <Skeleton className="h-4 w-16" />
                      <Skeleton className="h-4 w-20" />
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-3">
                  {dashboardData?.topHashtags?.map((hashtag: any, index: number) => (
                    <div 
                      key={hashtag.tag} 
                      className="flex items-center justify-between"
                      data-testid={`hashtag-item-${index}`}
                    >
                      <span className={`text-chart-${(index % 5) + 1}`}>
                        {hashtag.tag}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {hashtag.count.toLocaleString()} uses
                      </span>
                    </div>
                  )) || (
                    <p className="text-muted-foreground text-center py-4">
                      No hashtag data available. Analyze some videos to see trending hashtags.
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <Card className="mb-8" data-testid="card-quick-actions">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-4">
            <Button 
              onClick={() => handleAnalyzeVideo(prompt("Enter YouTube video URL:") || "")}
              className="flex items-center"
              data-testid="button-analyze-video"
            >
              <Play className="mr-2 h-4 w-4" />
              Analyze Video
            </Button>
            <Button 
              variant="outline"
              onClick={() => setLocation("/subscribe")}
              data-testid="button-upgrade-plan"
            >
              Upgrade Plan
            </Button>
          </CardContent>
        </Card>

        {/* Recent Videos Table */}
        <TrendingVideosTable 
          videos={dashboardData?.recentVideos || []}
          isLoading={isLoading}
          title="Recent Analyzed Videos"
        />
      </div>
    </div>
  );
}
