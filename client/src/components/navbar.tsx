import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ChartLine, Menu, X } from "lucide-react";
import { Link } from "wouter";
import { useAuth } from "@/lib/auth";

interface NavbarProps {
  onAuthClick?: () => void;
}

export default function Navbar({ onAuthClick }: NavbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const { user, logout } = useAuth();

  const handleLogout = async () => {
    await logout();
  };

  return (
    <nav className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-8">
            <Link href="/" className="flex items-center space-x-2" data-testid="link-home">
              <ChartLine className="text-primary text-2xl" />
              <span className="text-xl font-bold">YTShorts Analytics</span>
            </Link>
            <div className="hidden md:flex space-x-6">
              <Link href="/#features" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-features">
                Features
              </Link>
              <Link href="/#pricing" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-pricing">
                Pricing
              </Link>
              {user && (
                <Link href="/dashboard" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-dashboard">
                  Dashboard
                </Link>
              )}
            </div>
          </div>
          
          <div className="hidden md:flex items-center space-x-3">
            {user ? (
              <>
                <span className="text-sm text-muted-foreground" data-testid="text-user-greeting">
                  Welcome, {user.username}
                </span>
                <Button 
                  variant="ghost" 
                  onClick={handleLogout}
                  data-testid="button-logout"
                >
                  Sign Out
                </Button>
                <Link href="/dashboard">
                  <Button data-testid="button-dashboard">Dashboard</Button>
                </Link>
              </>
            ) : (
              <>
                <Button 
                  variant="ghost" 
                  onClick={onAuthClick}
                  data-testid="button-signin"
                >
                  Sign In
                </Button>
                <Button 
                  onClick={onAuthClick}
                  data-testid="button-get-started"
                >
                  Get Started
                </Button>
              </>
            )}
          </div>

          {/* Mobile menu button */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              data-testid="button-mobile-menu"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {isMenuOpen && (
          <div className="md:hidden py-4 border-t border-border" data-testid="mobile-menu">
            <div className="flex flex-col space-y-3">
              <Link 
                href="/#features" 
                className="text-muted-foreground hover:text-foreground transition-colors py-2"
                onClick={() => setIsMenuOpen(false)}
                data-testid="mobile-link-features"
              >
                Features
              </Link>
              <Link 
                href="/#pricing" 
                className="text-muted-foreground hover:text-foreground transition-colors py-2"
                onClick={() => setIsMenuOpen(false)}
                data-testid="mobile-link-pricing"
              >
                Pricing
              </Link>
              {user && (
                <Link 
                  href="/dashboard" 
                  className="text-muted-foreground hover:text-foreground transition-colors py-2"
                  onClick={() => setIsMenuOpen(false)}
                  data-testid="mobile-link-dashboard"
                >
                  Dashboard
                </Link>
              )}
              <div className="pt-3 border-t border-border">
                {user ? (
                  <>
                    <span className="text-sm text-muted-foreground block mb-3">
                      Welcome, {user.username}
                    </span>
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start mb-2"
                      onClick={handleLogout}
                      data-testid="mobile-button-logout"
                    >
                      Sign Out
                    </Button>
                    <Link href="/dashboard" className="block">
                      <Button className="w-full" data-testid="mobile-button-dashboard">
                        Dashboard
                      </Button>
                    </Link>
                  </>
                ) : (
                  <>
                    <Button 
                      variant="ghost" 
                      className="w-full justify-start mb-2"
                      onClick={() => {
                        onAuthClick?.();
                        setIsMenuOpen(false);
                      }}
                      data-testid="mobile-button-signin"
                    >
                      Sign In
                    </Button>
                    <Button 
                      className="w-full"
                      onClick={() => {
                        onAuthClick?.();
                        setIsMenuOpen(false);
                      }}
                      data-testid="mobile-button-get-started"
                    >
                      Get Started
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}
