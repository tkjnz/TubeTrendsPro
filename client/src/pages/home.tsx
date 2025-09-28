import { useState } from "react";
import Navbar from "@/components/navbar";
import AuthModal from "@/components/auth-modal";
import PricingCards from "@/components/pricing-cards";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ChartLine, TrendingUp, BarChart3, Hash, Users, RotateCcw, Video, Eye, Heart, Rocket, Play, Twitter, Linkedin, Youtube } from "lucide-react";

export default function Home() {
  const [showAuthModal, setShowAuthModal] = useState(false);

  const handleGetStarted = () => {
    setShowAuthModal(true);
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar onAuthClick={() => setShowAuthModal(true)} />
      
      {/* Hero Section */}
      <section className="relative py-20 overflow-hidden">
        <div className="absolute inset-0 gradient-bg opacity-10"></div>
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl md:text-6xl font-bold mb-6 bg-gradient-to-r from-primary via-chart-4 to-chart-2 bg-clip-text text-transparent">
              Decode YouTube Shorts Success Patterns
            </h1>
            <p className="text-xl md:text-2xl text-muted-foreground mb-8 leading-relaxed">
              Analyze trending YouTube Shorts, extract viral patterns, and create data-driven content strategies. Transform your channel with AI-powered insights.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
              <Button 
                onClick={handleGetStarted}
                size="lg"
                className="px-8 py-4 text-lg font-semibold"
                data-testid="button-get-started"
              >
                Start Free Analysis
              </Button>
              <Button 
                variant="outline" 
                size="lg"
                className="px-8 py-4 text-lg font-semibold"
                data-testid="button-watch-demo"
              >
                <Play className="mr-2 h-5 w-5" />
                Watch Demo
              </Button>
            </div>
            <div className="mt-12 grid grid-cols-3 gap-8 text-center">
              <div>
                <div className="text-3xl font-bold text-primary" data-testid="text-videos-analyzed">1M+</div>
                <div className="text-muted-foreground">Videos Analyzed</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-chart-2" data-testid="text-creators-helped">50K+</div>
                <div className="text-muted-foreground">Creators Helped</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-chart-3" data-testid="text-success-rate">95%</div>
                <div className="text-muted-foreground">Success Rate</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Powerful Analytics Features</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need to understand viral content patterns and boost your YouTube Shorts performance.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="hover:shadow-lg transition-shadow" data-testid="card-trending-content">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <TrendingUp className="text-primary text-xl" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Trending Content Discovery</h3>
                <p className="text-muted-foreground">Automatically collect and analyze trending YouTube Shorts based on view velocity and engagement metrics.</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow" data-testid="card-analytics-dashboard">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-chart-2/10 rounded-lg flex items-center justify-center mb-4">
                  <BarChart3 className="text-chart-2 text-xl" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Advanced Analytics Dashboard</h3>
                <p className="text-muted-foreground">Comprehensive metrics including engagement rates, hashtag performance, and audience demographics.</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow" data-testid="card-ai-patterns">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-chart-3/10 rounded-lg flex items-center justify-center mb-4">
                  <ChartLine className="text-chart-3 text-xl" />
                </div>
                <h3 className="text-xl font-semibold mb-3">AI Pattern Recognition</h3>
                <p className="text-muted-foreground">Machine learning algorithms identify successful content patterns and provide actionable recommendations.</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow" data-testid="card-hashtag-intelligence">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-chart-4/10 rounded-lg flex items-center justify-center mb-4">
                  <Hash className="text-chart-4 text-xl" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Hashtag Intelligence</h3>
                <p className="text-muted-foreground">Track hashtag performance, discover trending tags, and optimize your content for maximum reach.</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow" data-testid="card-competitor-analysis">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-chart-5/10 rounded-lg flex items-center justify-center mb-4">
                  <Users className="text-chart-5 text-xl" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Competitor Analysis</h3>
                <p className="text-muted-foreground">Monitor competitor strategies, benchmark performance, and identify content gaps in your niche.</p>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-shadow" data-testid="card-real-time-sync">
              <CardContent className="p-6">
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4">
                  <RotateCcw className="text-primary text-xl" />
                </div>
                <h3 className="text-xl font-semibold mb-3">Real-time Sync</h3>
                <p className="text-muted-foreground">Seamless integration with Airtable for data storage and Supabase for user management and authentication.</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Choose Your Plan</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Start free and scale as your channel grows. All plans include core analytics features.
            </p>
          </div>
          <PricingCards onSelectPlan={handleGetStarted} />
        </div>
      </section>

      {/* Dashboard Preview */}
      <section id="dashboard" className="py-20 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Powerful Analytics Dashboard</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Get deep insights into trending content patterns with our comprehensive analytics interface.
            </p>
          </div>
          
          <Card className="shadow-2xl" data-testid="card-dashboard-preview">
            <CardContent className="p-6">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
                <div>
                  <h3 className="text-2xl font-bold mb-1">Analytics Overview</h3>
                  <p className="text-muted-foreground">Last 30 days performance</p>
                </div>
                <div className="flex gap-3">
                  <Button size="sm" data-testid="button-sync-data">
                    <RotateCcw className="mr-2 h-4 w-4" />
                    Sync Data
                  </Button>
                  <Button variant="outline" size="sm" data-testid="button-export">
                    Export
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <Card className="bg-primary/5 border-primary/20" data-testid="card-stat-videos">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Videos Analyzed</p>
                        <p className="text-2xl font-bold text-primary" data-testid="text-videos-count">2,847</p>
                      </div>
                      <Video className="text-primary text-xl" />
                    </div>
                    <p className="text-xs text-chart-2 mt-2">↗ 12% from last month</p>
                  </CardContent>
                </Card>

                <Card className="bg-chart-2/5 border-chart-2/20" data-testid="card-stat-views">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Avg. Views</p>
                        <p className="text-2xl font-bold text-chart-2" data-testid="text-avg-views">1.2M</p>
                      </div>
                      <Eye className="text-chart-2 text-xl" />
                    </div>
                    <p className="text-xs text-chart-2 mt-2">↗ 8% from last month</p>
                  </CardContent>
                </Card>

                <Card className="bg-chart-3/5 border-chart-3/20" data-testid="card-stat-engagement">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Engagement Rate</p>
                        <p className="text-2xl font-bold text-chart-3" data-testid="text-engagement-rate">7.4%</p>
                      </div>
                      <Heart className="text-chart-3 text-xl" />
                    </div>
                    <p className="text-xs text-chart-5 mt-2">↘ 2% from last month</p>
                  </CardContent>
                </Card>

                <Card className="bg-chart-4/5 border-chart-4/20" data-testid="card-stat-viral-score">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Viral Score</p>
                        <p className="text-2xl font-bold text-chart-4" data-testid="text-viral-score">94</p>
                      </div>
                      <Rocket className="text-chart-4 text-xl" />
                    </div>
                    <p className="text-xs text-chart-2 mt-2">↗ 15% from last month</p>
                  </CardContent>
                </Card>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
                <Card className="bg-muted/30" data-testid="card-performance-chart">
                  <CardContent className="p-6">
                    <h4 className="text-lg font-semibold mb-4">View Performance Trend</h4>
                    <div className="chart-container">
                      {[60, 80, 45, 95, 70, 85, 55, 90, 65, 75].map((height, index) => (
                        <div 
                          key={index}
                          className="chart-bar" 
                          style={{ height: `${height}%` }}
                          data-testid={`chart-bar-${index}`}
                        />
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-muted/30" data-testid="card-hashtags">
                  <CardContent className="p-6">
                    <h4 className="text-lg font-semibold mb-4">Trending Hashtags</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between" data-testid="hashtag-viral">
                        <span className="text-primary">#viral</span>
                        <span className="text-sm text-muted-foreground">2.1M uses</span>
                      </div>
                      <div className="flex items-center justify-between" data-testid="hashtag-fyp">
                        <span className="text-chart-2">#fyp</span>
                        <span className="text-sm text-muted-foreground">1.8M uses</span>
                      </div>
                      <div className="flex items-center justify-between" data-testid="hashtag-trending">
                        <span className="text-chart-3">#trending</span>
                        <span className="text-sm text-muted-foreground">1.5M uses</span>
                      </div>
                      <div className="flex items-center justify-between" data-testid="hashtag-shorts">
                        <span className="text-chart-4">#shorts</span>
                        <span className="text-sm text-muted-foreground">1.2M uses</span>
                      </div>
                      <div className="flex items-center justify-between" data-testid="hashtag-dance">
                        <span className="text-chart-5">#dance</span>
                        <span className="text-sm text-muted-foreground">950K uses</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <ChartLine className="text-primary text-2xl" />
                <span className="text-xl font-bold">YTShorts Analytics</span>
              </div>
              <p className="text-muted-foreground mb-4 max-w-md">
                Unlock the secrets of viral YouTube Shorts with AI-powered analytics and data-driven insights.
              </p>
              <div className="flex space-x-4">
                <Button variant="ghost" size="icon" data-testid="link-twitter">
                  <Twitter className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" data-testid="link-linkedin">
                  <Linkedin className="h-5 w-5" />
                </Button>
                <Button variant="ghost" size="icon" data-testid="link-youtube">
                  <Youtube className="h-5 w-5" />
                </Button>
              </div>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground" data-testid="link-features">Features</Button></li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground" data-testid="link-pricing">Pricing</Button></li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground" data-testid="link-api">API</Button></li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground" data-testid="link-docs">Documentation</Button></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-muted-foreground">
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground" data-testid="link-about">About</Button></li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground" data-testid="link-blog">Blog</Button></li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground" data-testid="link-privacy">Privacy</Button></li>
                <li><Button variant="link" className="p-0 h-auto text-muted-foreground" data-testid="link-terms">Terms</Button></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 text-center text-muted-foreground">
            <p>&copy; 2024 YTShorts Analytics. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <AuthModal 
        open={showAuthModal} 
        onOpenChange={setShowAuthModal}
      />
    </div>
  );
}
