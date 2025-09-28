import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { TrendingUp } from "lucide-react";

interface AnalyticsOverviewProps {
  data?: any;
  isLoading: boolean;
}

export default function AnalyticsOverview({ data, isLoading }: AnalyticsOverviewProps) {
  if (isLoading) {
    return (
      <Card data-testid="card-analytics-loading">
        <CardHeader>
          <Skeleton className="h-6 w-48" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-32 w-full" />
            <div className="space-y-2">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-4 w-full" />
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card data-testid="card-analytics-overview">
      <CardHeader>
        <CardTitle className="flex items-center">
          <TrendingUp className="mr-2 h-5 w-5" />
          Performance Overview
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="chart-container mb-6">
          {/* Mock chart data visualization */}
          {[60, 80, 45, 95, 70, 85, 55, 90, 65, 75].map((height, index) => (
            <div 
              key={index}
              className="chart-bar" 
              style={{ height: `${height}%` }}
              data-testid={`overview-chart-bar-${index}`}
            />
          ))}
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <p className="text-muted-foreground">Top Performing Video</p>
              <p className="font-medium" data-testid="text-top-video">
                {data?.recentVideos?.[0]?.title || "No data available"}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">Best Engagement</p>
              <p className="font-medium" data-testid="text-best-engagement">
                {data?.recentVideos?.[0]?.engagementRate?.toFixed(1) || "0"}%
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="space-y-1">
              <p className="text-muted-foreground">Total Views</p>
              <p className="font-medium" data-testid="text-total-views">
                {data?.recentVideos?.reduce((sum: number, video: any) => sum + video.viewCount, 0)?.toLocaleString() || "0"}
              </p>
            </div>
            <div className="space-y-1">
              <p className="text-muted-foreground">Avg. Viral Score</p>
              <p className="font-medium" data-testid="text-avg-viral-score">
                {data?.stats?.avgViralScore || 0}
              </p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
