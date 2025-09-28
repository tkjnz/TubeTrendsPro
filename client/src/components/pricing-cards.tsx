import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";

interface PricingCardsProps {
  onSelectPlan: (plan: string) => void;
  currentPlan?: string;
}

export default function PricingCards({ onSelectPlan, currentPlan }: PricingCardsProps) {
  const plans = [
    {
      id: "free",
      name: "Free",
      price: "$0",
      period: "/month",
      description: "Perfect for getting started",
      features: [
        "100 video analyses/month",
        "Basic trending insights",
        "Standard support",
        "Export to CSV",
      ],
      buttonText: "Get Started Free",
      popular: false,
    },
    {
      id: "pro",
      name: "Pro",
      price: "$29",
      period: "/month",
      description: "For serious content creators",
      features: [
        "1,000 video analyses/month",
        "Advanced AI insights",
        "Competitor tracking",
        "Priority support",
        "API access",
        "Advanced exports",
      ],
      buttonText: "Start Pro Trial",
      popular: true,
    },
    {
      id: "enterprise",
      name: "Enterprise",
      price: "$99",
      period: "/month",
      description: "For teams and agencies",
      features: [
        "Unlimited analyses",
        "Custom AI models",
        "Team collaboration",
        "White-label options",
        "Dedicated support",
        "SLA guarantee",
      ],
      buttonText: "Contact Sales",
      popular: false,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
      {plans.map((plan) => (
        <Card 
          key={plan.id}
          className={`relative ${
            plan.popular 
              ? "border-2 border-primary scale-105" 
              : ""
          } ${
            currentPlan === plan.id 
              ? "ring-2 ring-chart-2" 
              : ""
          }`}
          data-testid={`card-plan-${plan.id}`}
        >
          {plan.popular && (
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
              <Badge className="bg-primary text-primary-foreground">
                Most Popular
              </Badge>
            </div>
          )}
          
          {currentPlan === plan.id && (
            <div className="absolute -top-4 right-4">
              <Badge variant="outline" className="bg-chart-2 text-white border-chart-2">
                Current Plan
              </Badge>
            </div>
          )}

          <CardHeader className="text-center">
            <CardTitle className="text-2xl">{plan.name}</CardTitle>
            <div className="flex items-baseline justify-center">
              <span className="text-4xl font-bold" data-testid={`text-price-${plan.id}`}>
                {plan.price}
              </span>
              <span className="text-lg text-muted-foreground">{plan.period}</span>
            </div>
            <p className="text-muted-foreground">{plan.description}</p>
          </CardHeader>

          <CardContent className="space-y-6">
            <ul className="space-y-3">
              {plan.features.map((feature, index) => (
                <li 
                  key={index} 
                  className="flex items-center"
                  data-testid={`feature-${plan.id}-${index}`}
                >
                  <Check className="text-chart-2 mr-3 h-4 w-4 flex-shrink-0" />
                  <span className="text-sm">{feature}</span>
                </li>
              ))}
            </ul>

            <Button 
              className={`w-full ${
                plan.popular 
                  ? "bg-primary text-primary-foreground hover:bg-primary/90" 
                  : ""
              }`}
              variant={plan.popular ? "default" : "outline"}
              onClick={() => onSelectPlan(plan.id)}
              disabled={currentPlan === plan.id || (plan.id === "free" && !currentPlan)}
              data-testid={`button-select-${plan.id}`}
            >
              {currentPlan === plan.id 
                ? "Current Plan" 
                : plan.buttonText
              }
            </Button>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
