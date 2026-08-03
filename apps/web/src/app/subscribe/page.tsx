import { SubscribeForm } from "@/components/billing/subscribe-form";
import { getBillingPlans } from "@/lib/billing/billing-api";

const fallbackPlans = [
  {
    id: "monthly",
    code: "digital-monthly",
    name: "Digital Monthly",
    interval: "monthly" as const,
    price: "299.00",
    currency: "ETB",
    features: [
      "Unlimited premium stories",
      "Subscriber-only analysis",
      "Priority editorial updates"
    ],
    isActive: true
  },
  {
    id: "annual",
    code: "digital-annual",
    name: "Digital Annual",
    interval: "annual" as const,
    price: "2990.00",
    currency: "ETB",
    features: [
      "Unlimited premium stories",
      "Annual savings",
      "Priority editorial updates"
    ],
    isActive: true
  }
];

export default async function SubscribePage() {
  const { data: livePlans, isFallback } = await getBillingPlans();
  const plans = livePlans.length > 0 ? livePlans : fallbackPlans;

  return (
    <main className="min-h-screen bg-[var(--color-ink)] text-[var(--color-paper)]">
      <div className="mx-auto max-w-7xl px-6 py-10 lg:px-10">
        <header className="border-b border-white/10 pb-8">
          <p className="text-xs uppercase tracking-[0.35em] text-[var(--color-gold)]">
            Kumneger Media Membership
          </p>
          <h1 className="mt-3 text-4xl font-semibold lg:text-6xl">
            Start a subscriber-supported reading plan.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--color-mist)]">
            Payments are routed through Chapa for mobile money and card support. We verify every payment before activating access.
          </p>
          {isFallback ? (
            <div className="mt-5 rounded-2xl border border-[var(--color-gold)]/20 bg-[rgba(228,182,77,0.08)] px-4 py-3 text-sm text-[var(--color-mist)]">
              Billing API is unavailable right now, so these plan values are preview defaults until the backend is up.
            </div>
          ) : null}
        </header>

        <section className="mt-8 grid gap-8 lg:grid-cols-[1fr_0.9fr]">
          <div className="grid gap-6">
            {plans.map((plan) => (
              <article key={plan.code} className="rounded-[1.75rem] border border-white/10 bg-[var(--color-panel)] p-6">
                <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">{plan.interval}</p>
                <h2 className="mt-3 text-3xl font-semibold">{plan.name}</h2>
                <p className="mt-3 text-lg text-[var(--color-gold-soft)]">
                  {plan.price} {plan.currency}
                </p>
                <div className="mt-5 space-y-3 text-sm text-[var(--color-mist)]">
                  {(plan.features ?? []).map((feature) => (
                    <p key={feature}>{feature}</p>
                  ))}
                </div>
              </article>
            ))}
          </div>

          <section className="rounded-[2rem] border border-[var(--color-gold)]/20 bg-[linear-gradient(180deg,rgba(228,182,77,0.12),rgba(23,29,37,0.95))] p-7 lg:p-8">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">Checkout</p>
            <h2 className="mt-3 text-3xl font-semibold">Reader subscription details</h2>
            <p className="mt-4 text-sm leading-7 text-[var(--color-mist)]">
              After this step, you will be redirected to Chapa checkout. When payment completes, Kumneger verifies the transaction before activating your subscription. Referral codes are supported here too.
            </p>
            <div className="mt-8">
              <SubscribeForm plans={plans} />
            </div>
          </section>
        </section>
      </div>
    </main>
  );
}
