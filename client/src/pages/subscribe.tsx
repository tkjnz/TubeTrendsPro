import { useStripe, Elements, PaymentElement, useElements } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { useEffect, useState } from 'react';
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import PricingCards from "@/components/pricing-cards";
import Navbar from "@/components/navbar";

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  throw new Error('Missing required Stripe key: VITE_STRIPE_PUBLIC_KEY');
}
const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY);

const SubscribeForm = ({ priceId }: { priceId: string }) => {
  const stripe = useStripe();
  const elements = useElements();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (!stripe || !elements) {
      setIsLoading(false);
      return;
    }

    const { error } = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: window.location.origin + "/dashboard",
      },
    });

    if (error) {
      toast({
        title: "Payment Failed",
        description: error.message,
        variant: "destructive",
      });
    } else {
      toast({
        title: "Payment Successful",
        description: "You are subscribed!",
      });
    }
    setIsLoading(false);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement />
      <Button 
        type="submit" 
        className="w-full" 
        disabled={!stripe || isLoading}
        data-testid="button-subscribe-submit"
      >
        {isLoading ? "Processing..." : "Subscribe"}
      </Button>
    </form>
  );
};

export default function Subscribe() {
  const [clientSecret, setClientSecret] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("");
  const { user, isLoading: authLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!authLoading && !user) {
      setLocation("/auth");
    }
  }, [user, authLoading, setLocation]);

  const handlePlanSelect = async (planType: string) => {
    if (!user) return;

    // Map plan types to Stripe price IDs (these would be your actual Stripe price IDs)
    const priceIds = {
      pro: process.env.VITE_STRIPE_PRO_PRICE_ID || "price_pro_placeholder",
      enterprise: process.env.VITE_STRIPE_ENTERPRISE_PRICE_ID || "price_enterprise_placeholder",
    };

    const priceId = priceIds[planType as keyof typeof priceIds];
    if (!priceId) return;

    try {
      const response = await apiRequest("POST", "/api/create-subscription", { priceId });
      const data = await response.json();
      
      if (data.clientSecret) {
        setClientSecret(data.clientSecret);
        setSelectedPlan(planType);
      }
    } catch (error: any) {
      console.error("Error creating subscription:", error);
    }
  };

  if (authLoading || !user) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!clientSecret) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center mb-16">
            <h1 className="text-4xl font-bold mb-4" data-testid="text-subscribe-title">
              Upgrade Your Plan
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Choose the plan that fits your content creation needs and unlock powerful analytics features.
            </p>
          </div>
          
          <PricingCards 
            onSelectPlan={handlePlanSelect}
            currentPlan={user.subscriptionTier}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-4" data-testid="text-checkout-title">
            Complete Your Subscription
          </h1>
          <p className="text-muted-foreground">
            You're subscribing to the {selectedPlan.toUpperCase()} plan
          </p>
        </div>

        <Card data-testid="card-payment-form">
          <CardHeader>
            <CardTitle>Payment Information</CardTitle>
          </CardHeader>
          <CardContent>
            <Elements stripe={stripePromise} options={{ clientSecret }}>
              <SubscribeForm priceId={selectedPlan} />
            </Elements>
          </CardContent>
        </Card>

        <div className="mt-8 text-center">
          <Button
            variant="link"
            onClick={() => setLocation("/dashboard")}
            data-testid="button-back-dashboard"
          >
            ← Back to Dashboard
          </Button>
        </div>
      </div>
    </div>
  );
}
