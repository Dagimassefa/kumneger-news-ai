import { PublicSiteShell } from "@/components/reader/public-site-shell";
import { SubscribeForm } from "@/components/billing/subscribe-form";
import { getBillingPlans } from "@/lib/billing/billing-api";

export default async function SubscribePage() {
  const { data: plans, isFallback } = await getBillingPlans();
  return <PublicSiteShell><main className="mx-auto max-w-7xl px-5 py-10 sm:px-6 lg:px-10">
    <header className="border-b-2 border-[var(--color-ink)] pb-6"><p className="section-label">Kumneger Media membership</p><h1 className="display-font mt-3 text-5xl font-bold leading-tight">Support independent journalism</h1><p className="mt-3 max-w-2xl leading-7 text-[var(--color-ink-muted)]">Choose a plan for access to subscriber reporting. Payments are processed securely through Chapa.</p></header>
    {isFallback ? <p role="status" className="mt-6 border-l-4 border-[var(--color-accent)] bg-white p-4">Membership plans are temporarily unavailable. Please try again later.</p> : plans.length === 0 ? <p className="mt-6">There are no membership plans available at the moment.</p> : <section className="mt-8 grid items-start gap-8 lg:grid-cols-2"><div><h2 className="text-xl font-bold">Available plans</h2><div className="mt-4 grid gap-4">{plans.map(plan => <article key={plan.code} className="border border-[var(--color-line)] bg-white p-6"><p className="text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">{plan.interval}</p><h3 className="display-font mt-2 text-3xl font-bold">{plan.name}</h3><p className="mt-2 text-lg font-semibold">{plan.price} {plan.currency}</p><ul className="mt-4 space-y-2 text-sm text-[var(--color-ink-muted)]">{(plan.features ?? []).map(feature => <li key={feature}>{feature}</li>)}</ul></article>)}</div></div><section className="border border-[var(--color-line)] bg-white p-6 sm:p-8"><h2 className="text-xl font-bold">Your details</h2><p className="mt-2 text-sm leading-6 text-[var(--color-ink-muted)]">You will be redirected to Chapa to complete payment.</p><div className="mt-6"><SubscribeForm plans={plans} /></div></section></section>}
  </main></PublicSiteShell>;
}
