import { Card, CardContent } from "@/components/ui/card";
import { Video, Eye, Heart, Rocket } from "lucide-react";

interface StatsGridProps {
  stats?: {
    videosAnalyzed?: number;
    avgViews?: number;
    avgEngagement?: number;
    avgViralScore?: number;
    usageCount?: number;
    monthlyLimit?: number;
  };
}

export default function StatsGrid({ stats }: StatsGridProps) {
  const formatNumber = (num: number) => {
    if (num >= 1000000) {
      return (num / 1000000).toFixed(1) + 'M';
    }
    if (num >= 1000) {
      return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
  };

  const getChangeIndicator = (value: number, type: string) => {
    // Mock change calculation - in real app this would come from historical data
    const changes = { positive: "↗", negative: "↘", neutral: "→" };
    const changeType = Math.random() > 0.3 ? "positive" : Math.random() > 0.5 ? "negative" : "neutral";
    const changeValue = Math.floor(Math.random() * 20) + 1;
    
    return {
      indicator: changes[changeType as keyof typeof changes],
      value: changeValue,
      color: changeType === "positive" ? "text-chart-2" : changeType === "negative" ? "text-chart-5" : "text-muted-foreground"
    };
  };

  const statCards = [
    {
      title: "Videos Analyzed",
      value: stats?.videosAnalyzed || 0,
      icon: Video,
      color: "text-primary",
      bgColor: "bg-primary/5",
      borderColor: "border-primary/20",
      testId: "card-stat-videos"
    },
    {
      title: "Avg. Views",
      value: stats?.avgViews || 0,
      icon: Eye,
      color: "text-chart-2",
      bgColor: "bg-chart-2/5",
      borderColor: "border-chart-2/20",
      testId: "card-stat-views",
      format: true
    },
    {
      title: "Engagement Rate",
      value: stats?.avgEngagement || 0,
      icon: Heart,
      color: "text-chart-3",
      bgColor: "bg-chart-3/5",
      borderColor: "border-chart-3/20",
      testId: "card-stat-engagement",
      suffix: "%"
    },
    {
      title: "Viral Score",
      value: stats?.avgViralScore || 0,
      icon: Rocket,
      color: "text-chart-4",
      bgColor: "bg-chart-4/5",
      borderColor: "border-chart-4/20",
      testId: "card-stat-viral-score"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      {statCards.map((stat) => {
        const change = getChangeIndicator(stat.value, stat.title);
        const Icon = stat.icon;
        
        return (
          <Card 
            key={stat.title}
            className={`${stat.bgColor} ${stat.borderColor}`}
            data-testid={stat.testId}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className={`text-2xl font-bold ${stat.color}`} data-testid={`text-${stat.testId.split('-').pop()}`}>
                    {stat.format ? formatNumber(stat.value) : Math.round(stat.value)}
                    {stat.suffix || ""}
                  </p>
                </div>
                <Icon className={`${stat.color} text-xl`} />
              </div>
              <p className={`text-xs mt-2 ${change.color}`}>
                {change.indicator} {change.value}% from last month
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
