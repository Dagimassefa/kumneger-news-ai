import { DigestForm } from "@/components/growth/digest-form";
import { getMembershipHub } from "@/lib/growth/growth-api";
import {
  generateReferralCodeAction,
  updateDigestPreferenceAction
} from "./actions";

export default async function MembershipPage({
  params
}: {
  params: Promise<{ txRef: string }>;
}) {
  const { txRef } = await params;
  const { data, isFallback } = await getMembershipHub(txRef);

  if (!data) {
    return (
      <main className="min-h-screen bg-[var(--color-ink)] text-[var(--color-paper)]">
        <div className="mx-auto max-w-4xl px-6 py-12 lg:px-10">
          <div className="rounded-[2rem] border border-white/10 bg-[var(--color-panel)] p-8">
            <h1 className="text-3xl font-semibold">Membership hub unavailable</h1>
            <p className="mt-4 text-sm text-[var(--color-mist)]">
              We could not load this membership profile. Check the transaction reference and make sure the API is running.
            </p>
          </div>
        </div>
      </main>
    );
  }

  const digestAction = updateDigestPreferenceAction.bind(null, txRef);
  const referralAction = generateReferralCodeAction.bind(null, txRef);
  const referralLink = data.referral
    ? `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/subscribe?ref=${data.referral.code}`
    : null;

  return (
    <main className="min-h-screen bg-[var(--color-ink)] text-[var(--color-paper)]">
      <div className="mx-auto max-w-6xl px-6 py-10 lg:px-10">
        <header className="border-b border-white/10 pb-8">
          <p className="text-xs uppercase tracking-[0.35em] text-[var(--color-gold)]">
            Subscriber Hub
          </p>
          <h1 className="mt-3 text-4xl font-semibold lg:text-6xl">
            Manage your digest and referral benefits.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--color-mist)]">
            This member page is keyed off your subscription transaction reference and currently supports digest settings plus referral sharing.
          </p>
          {isFallback ? (
            <div className="mt-5 rounded-2xl border border-[var(--color-gold)]/20 bg-[rgba(228,182,77,0.08)] px-4 py-3 text-sm text-[var(--color-mist)]">
              Some membership data may be stale because the growth API is in fallback mode.
            </div>
          ) : null}
        </header>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_0.95fr]">
          <section className="rounded-[2rem] border border-white/10 bg-[var(--color-panel)] p-7">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">
              Email Digest
            </p>
            <h2 className="mt-3 text-3xl font-semibold">Subscriber story briefings</h2>
            <p className="mt-4 text-sm leading-7 text-[var(--color-mist)]">
              Choose whether you want curated reader recommendations sent daily or weekly.
            </p>
            <div className="mt-8">
              <DigestForm
                action={digestAction}
                defaultOptIn={data.subscription.digestOptIn}
                defaultFrequency={data.subscription.digestFrequency}
              />
            </div>
          </section>

          <section className="rounded-[2rem] border border-[var(--color-gold)]/20 bg-[linear-gradient(180deg,rgba(228,182,77,0.12),rgba(23,29,37,0.95))] p-7">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">
              Referral Program
            </p>
            <h2 className="mt-3 text-3xl font-semibold">Invite readers and earn credit</h2>
            <p className="mt-4 text-sm leading-7 text-[var(--color-mist)]">
              Active subscribers can generate a referral code. Successful conversions currently add 50 ETB in tracked referral credit.
            </p>

            {data.referral ? (
              <div className="mt-8 space-y-4">
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                    Referral code
                  </p>
                  <p className="mt-2 text-xl font-semibold">{data.referral.code}</p>
                </div>
                <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                    Share link
                  </p>
                  <p className="mt-2 break-all text-sm text-[var(--color-paper)]">
                    {referralLink}
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                      Clicks
                    </p>
                    <p className="mt-2 text-2xl font-semibold">{data.referral.clicks}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                      Conversions
                    </p>
                    <p className="mt-2 text-2xl font-semibold">{data.referral.conversions}</p>
                  </div>
                  <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-gold-soft)]">
                      Credit
                    </p>
                    <p className="mt-2 text-2xl font-semibold">
                      {data.referral.creditBalanceEtb} ETB
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <form action={referralAction} className="mt-8">
                <button
                  type="submit"
                  className="rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)]"
                >
                  Generate referral code
                </button>
              </form>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
