// CareerUp Pro — Secure Razorpay Checkout (UPI / Cards / NetBanking) with Free Sandbox Mode (FR16).
import { useEffect, useState } from 'react';
import { Check, CreditCard, Crown, ShieldCheck, Sparkles, Tag } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { PageHeader } from '@/components/common';
import { api } from '@/lib/api';
import { useToast } from '@/components/ui/toaster';

interface PaymentOrder {
  orderId: string;
  planName: string;
  amountPaise: number;
  currency: string;
  couponCode?: string;
  status: string;
  paymentId?: string;
  sandboxMode?: boolean;
  createdAt: string;
}

const BENEFITS = [
  'Priority 1:1 Mentor Zoom & WhatsApp Access',
  'Unlimited ATS Resume Keyword Scoring & CareerPilot AI',
  'Exclusive Verified Jobs & Early Hackathon Invites',
  'Tamper-Proof Organization QR Certificates & Analytics',
];

const PLANS = [
  { id: 'pro_monthly', name: 'CareerUp Pro Monthly', priceInr: 199, period: '/month', tag: 'Flexible' },
  { id: 'pro_yearly', name: 'CareerUp Pro Yearly', priceInr: 1499, period: '/year', tag: 'Save 37%' },
] as const;

export default function Premium() {
  const toast = useToast();
  const [selectedPlan, setSelectedPlan] = useState<'pro_monthly' | 'pro_yearly'>('pro_monthly');
  const [coupon, setCoupon] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{ isPro: boolean; proPlan: string; liveGatewayConfigured: boolean; orders: PaymentOrder[] } | null>(null);

  const loadStatus = () => {
    void api.get<{ isPro: boolean; proPlan: string; liveGatewayConfigured: boolean; orders: PaymentOrder[] }>('/payments/me')
      .then(setStatus)
      .catch(() => null);
  };

  useEffect(() => {
    loadStatus();
  }, []);

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const order = await api.post<{
        ok: boolean;
        orderId: string;
        amountPaise: number;
        currency: string;
        planName: string;
        appliedCoupon?: string;
        keyId: string;
        sandboxMode: boolean;
        sandboxPaymentId?: string;
        sandboxSignature?: string;
      }>('/payments/create-order', { planId: selectedPlan, couponCode: coupon.trim() || undefined });

      if (order.sandboxMode && order.sandboxPaymentId && order.sandboxSignature) {
        // Complete cryptographically verified Sandbox Checkout (HMAC-SHA256 verified on server)
        const verified = await api.post<{ ok: boolean; planName: string; paymentId: string }>('/payments/verify', {
          razorpay_order_id: order.orderId,
          razorpay_payment_id: order.sandboxPaymentId,
          razorpay_signature: order.sandboxSignature,
        });
        toast(`Payment verified (${verified.paymentId}) — ${verified.planName} activated!`);
        setCoupon('');
        loadStatus();
        return;
      }

      toast(`Razorpay Order ${order.orderId} created for ₹${order.amountPaise / 100}.`);
      loadStatus();
    } catch (e) {
      toast(e instanceof Error ? e.message : 'Payment failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <PageHeader
        title="CareerUp Pro & Razorpay Checkout"
        subtitle="Server-verified pricing, single-use coupon protection, and HMAC-SHA256 payment verification."
        actions={
          <Badge variant={status?.isPro ? 'default' : 'secondary'} className="gap-1.5">
            <Crown className="size-3.5" /> {status?.isPro ? `Active: ${status.proPlan}` : 'Free Student Plan'}
          </Badge>
        }
      />

      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="border-primary/25">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Crown className="size-5 text-primary" /> Choose Your Plan</CardTitle>
            <CardDescription>All prices are enforced strictly on the server (zero client-side price tampering).</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="grid gap-3 sm:grid-cols-2">
              {PLANS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setSelectedPlan(p.id)}
                  className={`flex flex-col items-start gap-1 rounded-xl border p-4 text-left transition ${
                    selectedPlan === p.id ? 'border-primary bg-primary/10 ring-1 ring-primary' : 'hover:bg-muted/40'
                  }`}
                >
                  <div className="flex w-full items-center justify-between">
                    <span className="text-sm font-semibold">{p.name}</span>
                    <Badge variant="outline" className="text-[10px]">{p.tag}</Badge>
                  </div>
                  <p className="mt-1 text-2xl font-extrabold">₹{p.priceInr}<span className="text-xs font-normal text-muted-foreground">{p.period}</span></p>
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2">
              <div className="relative flex-1">
                <Tag className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
                <Input
                  className="pl-9 font-mono text-xs uppercase"
                  placeholder="Promo code (try STUDENT50 for 50% off)"
                  value={coupon}
                  onChange={(e) => setCoupon(e.target.value)}
                  aria-label="Coupon code"
                />
              </div>
            </div>

            <Button size="lg" disabled={loading} onClick={() => void handleCheckout()} className="w-full gap-2">
              <CreditCard className="size-4" />
              {loading ? 'Processing Secure Checkout...' : status?.liveGatewayConfigured ? 'Pay with Razorpay (UPI / Card)' : 'Complete Sandbox Razorpay Payment (₹0 Test)'}
            </Button>

            <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="size-4 text-success" />
              {status?.liveGatewayConfigured
                ? 'Live Razorpay Gateway active with HMAC-SHA256 server signature verification.'
                : 'Running in Free Razorpay Sandbox Mode (HMAC-SHA256 verified). Add RAZORPAY_KEY_ID & RAZORPAY_KEY_SECRET in Vercel for live UPI/Cards.'}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Sparkles className="size-5 text-warning" /> Pro Benefits &amp; Receipts</CardTitle>
            <CardDescription>Included with every CareerUp Pro subscription.</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <ul className="flex flex-col gap-2 text-sm">
              {BENEFITS.map((b) => (
                <li key={b} className="flex items-center gap-2">
                  <Check className="size-4 text-success" /> {b}
                </li>
              ))}
            </ul>

            {status?.orders && status.orders.length > 0 && (
              <div className="mt-2 border-t pt-3">
                <p className="mb-2 text-xs font-semibold uppercase text-muted-foreground">Recent Verified Orders</p>
                <div className="flex flex-col gap-2">
                  {status.orders.slice(0, 4).map((o) => (
                    <div key={o.orderId} className="flex items-center justify-between rounded-lg border bg-muted/30 p-2.5 text-xs">
                      <div>
                        <p className="font-semibold">{o.planName} {o.couponCode ? `(${o.couponCode})` : ''}</p>
                        <p className="font-mono text-[10px] text-muted-foreground">{o.paymentId || o.orderId}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold">₹{o.amountPaise / 100}</p>
                        <Badge variant={o.status === 'paid' ? 'default' : 'secondary'} className="text-[10px]">{o.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
