import { PublicSiteShell } from "@/components/reader/public-site-shell";
import { verifyBillingTransaction } from "@/lib/billing/billing-api";

export default async function SubscribeReturnPage({
  searchParams
}: {
  searchParams?: Promise<{ tx_ref?: string; trx_ref?: string; status?: string }>;
}) {
  const params = searchParams ? await searchParams : undefined;
  const txRef = params?.tx_ref ?? params?.trx_ref ?? "";
  const { data, isFallback } = txRef
    ? await verifyBillingTransaction(txRef)
    : {
        data: null,
        isFallback: true
      };

  return (
    <PublicSiteShell>
      <main className="mx-auto max-w-4xl px-6 pb-14 pt-10 lg:px-10 lg:pt-14">
        <section className="rounded-[2rem] border border-[var(--color-gold)]/20 bg-[linear-gradient(180deg,rgba(83,66,27,0.92),rgba(23,29,37,0.97))] p-8 text-[var(--color-paper)] shadow-[var(--shadow-strong)] lg:p-10">
          <p className="text-xs uppercase tracking-[0.35em] text-[var(--color-gold)]">
            Payment Return
          </p>
          <h1 className="mt-4 text-4xl font-semibold lg:text-5xl">
            {data?.paymentStatus === "success"
              ? "Subscription activated."
              : "Payment received and awaiting confirmation."}
          </h1>
          <p className="mt-5 text-sm leading-7 text-[var(--color-mist)]">
            Chapa redirects back here after payment. Kumneger then verifies the transaction server-side before finalizing subscription status.
          </p>

          <div className="mt-8 grid gap-4 text-sm text-[var(--color-mist)]">
            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">Transaction ref</p>
              <p className="mt-2 text-base text-white">{txRef || "Not provided"}</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">Payment status</p>
              <p className="mt-2 text-base text-white">{data?.paymentStatus ?? params?.status ?? "pending"}</p>
            </div>

            <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">Subscription status</p>
              <p className="mt-2 text-base text-white">{data?.subscription.status ?? "pending"}</p>
            </div>
          </div>

          {isFallback ? (
            <div className="mt-6 rounded-2xl border border-[var(--color-gold)]/20 bg-[rgba(228,182,77,0.08)] px-4 py-3 text-sm text-[var(--color-mist)]">
              Billing verification data is not available yet. If the API is running, try refreshing this page in a moment.
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap gap-3">
            {txRef ? (
              <a
                href={`/membership/${txRef}`}
                className="rounded-full border border-white/15 px-5 py-3 text-sm font-medium text-white transition hover:border-white/35 hover:bg-white/5"
              >
                Open member hub
              </a>
            ) : null}
            <a
              href="/stories"
              className="rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)]"
            >
              Return to stories
            </a>
            <a
              href="/subscribe"
              className="rounded-full border border-white/15 px-5 py-3 text-sm font-medium text-white transition hover:border-white/35 hover:bg-white/5"
            >
              Back to plans
            </a>
          </div>
        </section>
      </main>
    </PublicSiteShell>
  );
}
