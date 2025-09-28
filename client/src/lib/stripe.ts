import { loadStripe } from '@stripe/stripe-js';

if (!import.meta.env.VITE_STRIPE_PUBLIC_KEY) {
  console.warn('Stripe public key not found. Payment functionality will be limited.');
}

export const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || '');

export const STRIPE_PRICE_IDS = {
  pro: import.meta.env.VITE_STRIPE_PRO_PRICE_ID || 'price_pro_placeholder',
  enterprise: import.meta.env.VITE_STRIPE_ENTERPRISE_PRICE_ID || 'price_enterprise_placeholder',
};

export const createSubscription = async (priceId: string) => {
  const response = await fetch('/api/create-subscription', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ priceId }),
  });

  if (!response.ok) {
    throw new Error('Failed to create subscription');
  }

  return response.json();
};

export const getSubscriptionPlans = () => [
  {
    id: 'free',
    name: 'Free',
    price: 0,
    priceId: null,
    features: [
      '100 video analyses/month',
      'Basic trending insights',
      'Standard support',
      'Export to CSV',
    ],
  },
  {
    id: 'pro',
    name: 'Pro',
    price: 29,
    priceId: STRIPE_PRICE_IDS.pro,
    features: [
      '1,000 video analyses/month',
      'Advanced AI insights',
      'Competitor tracking',
      'Priority support',
      'API access',
      'Advanced exports',
    ],
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    price: 99,
    priceId: STRIPE_PRICE_IDS.enterprise,
    features: [
      'Unlimited analyses',
      'Custom AI models',
      'Team collaboration',
      'White-label options',
      'Dedicated support',
      'SLA guarantee',
    ],
  },
];
