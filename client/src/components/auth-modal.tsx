import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";

interface AuthModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function AuthModal({ open, onOpenChange }: AuthModalProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signup");
  const [email, setEmail] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const authMutation = useMutation({
    mutationFn: async (data: any) => {
      const endpoint = mode === "signin" ? "/api/auth/login" : "/api/auth/register";
      return apiRequest("POST", endpoint, data);
    },
    onSuccess: () => {
      toast({
        title: "Success!",
        description: mode === "signin" ? "Welcome back!" : "Account created successfully!",
      });
      onOpenChange(false);
      setLocation("/dashboard");
    },
    onError: (error: any) => {
      toast({
        title: "Authentication Failed",
        description: error.message || "Please check your credentials and try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (mode === "signup") {
      authMutation.mutate({ email, username, password });
    } else {
      authMutation.mutate({ email, password });
    }
  };

  const resetForm = () => {
    setEmail("");
    setUsername("");
    setPassword("");
    setMode("signup");
  };

  return (
    <Dialog open={open} onOpenChange={(newOpen) => {
      onOpenChange(newOpen);
      if (!newOpen) resetForm();
    }}>
      <DialogContent className="sm:max-w-md" data-testid="modal-auth">
        <DialogHeader>
          <DialogTitle className="text-center text-2xl">
            {mode === "signin" ? "Welcome Back" : "Get Started"}
          </DialogTitle>
          <p className="text-center text-muted-foreground">
            {mode === "signin" 
              ? "Sign in to your account" 
              : "Sign up to start analyzing YouTube Shorts"
            }
          </p>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="modal-email">Email</Label>
            <Input
              id="modal-email"
              type="email"
              placeholder="your@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              data-testid="input-modal-email"
            />
          </div>

          {mode === "signup" && (
            <div className="space-y-2">
              <Label htmlFor="modal-username">Username</Label>
              <Input
                id="modal-username"
                type="text"
                placeholder="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
                data-testid="input-modal-username"
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="modal-password">Password</Label>
            <Input
              id="modal-password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              data-testid="input-modal-password"
            />
          </div>

          <Button 
            type="submit" 
            className="w-full"
            disabled={authMutation.isPending}
            data-testid="button-modal-submit"
          >
            {authMutation.isPending 
              ? "Loading..." 
              : mode === "signin" ? "Sign In" : "Create Account"
            }
          </Button>
        </form>

        <div className="space-y-4">
          <Separator />
          
          <Button 
            type="button" 
            variant="outline"
            className="w-full"
            disabled
            data-testid="button-modal-google"
          >
            Continue with Google (Coming Soon)
          </Button>
        </div>

        <p className="text-center text-sm text-muted-foreground">
          {mode === "signin" ? "Don't have an account?" : "Already have an account?"}
          {" "}
          <Button
            type="button"
            variant="link"
            className="p-0 h-auto text-primary"
            onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            data-testid="button-modal-switch"
          >
            {mode === "signin" ? "Sign up" : "Sign in"}
          </Button>
        </p>
      </DialogContent>
    </Dialog>
  );
}
