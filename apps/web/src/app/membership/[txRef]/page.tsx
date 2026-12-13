import { PublicSiteShell } from "@/components/reader/public-site-shell";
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
      <PublicSiteShell>
        <main className="mx-auto max-w-4xl px-6 pb-14 pt-10 lg:px-10 lg:pt-14">
          <div className="rounded-[2rem] border border-[var(--color-line)] bg-[var(--color-surface)] p-8 shadow-[var(--shadow-soft)]">
            <h1 className="display-font text-3xl text-[var(--color-ink)]">
              Membership hub unavailable
            </h1>
            <p className="mt-4 text-sm text-[var(--color-ink-muted)]">
              We could not load this membership profile. Check the transaction reference and make sure the API is running.
            </p>
          </div>
        </main>
      </PublicSiteShell>
    );
  }

  const digestAction = updateDigestPreferenceAction.bind(null, txRef);
  const referralAction = generateReferralCodeAction.bind(null, txRef);
  const referralLink = data.referral
    ? `${process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"}/subscribe?ref=${data.referral.code}`
    : null;

  return (
    <PublicSiteShell>
      <main className="mx-auto max-w-6xl px-6 pb-14 pt-10 lg:px-10 lg:pt-14">
        <header className="border-b-2 border-[var(--color-ink)] pb-6">
          <p className="section-label">Subscriber Hub</p>
          <h1 className="display-font mt-4 max-w-3xl text-4xl leading-[0.98] text-[var(--color-ink)] lg:text-6xl">
            Manage your digest and referral benefits.
          </h1>
          <p className="mt-5 max-w-2xl text-sm leading-7 text-[var(--color-ink-muted)]">
            This member page is keyed off your subscription transaction reference and currently supports digest settings plus referral sharing.
          </p>
          {isFallback ? (
            <div className="mt-5 rounded-2xl border border-[var(--color-line)] bg-[var(--color-warning-soft)] px-4 py-3 text-sm text-[var(--color-ink-muted)]">
              Some membership data may be stale because the growth API is in fallback mode.
            </div>
          ) : null}
        </header>

        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_0.95fr]">
          <section className="border border-[var(--color-line)] bg-white p-7 text-[var(--color-ink)]">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-accent)]">
              Email Digest
            </p>
            <h2 className="mt-3 text-3xl font-semibold">Subscriber story briefings</h2>
            <p className="mt-4 text-sm leading-7 text-[var(--color-ink-muted)]">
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

          <section className="border border-[var(--color-line)] bg-white p-7 text-[var(--color-ink)]">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-accent)]">
              Referral Program
            </p>
            <h2 className="mt-3 text-3xl font-semibold">Invite readers and earn credit</h2>
            <p className="mt-4 text-sm leading-7 text-[var(--color-ink-muted)]">
              Active subscribers can generate a referral code. Successful conversions currently add 50 ETB in tracked referral credit.
            </p>

            {data.referral ? (
              <div className="mt-8 space-y-4">
                <div className="border border-[var(--color-line)] bg-[var(--color-background)] p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-accent)]">
                    Referral code
                  </p>
                  <p className="mt-2 text-xl font-semibold">{data.referral.code}</p>
                </div>
                <div className="border border-[var(--color-line)] bg-[var(--color-background)] p-4">
                  <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-accent)]">
                    Share link
                  </p>
                  <p className="mt-2 break-all text-sm text-[var(--color-ink)]">
                    {referralLink}
                  </p>
                </div>
                <div className="grid gap-4 sm:grid-cols-3">
                  <div className="border border-[var(--color-line)] bg-[var(--color-background)] p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-accent)]">
                      Clicks
                    </p>
                    <p className="mt-2 text-2xl font-semibold">{data.referral.clicks}</p>
                  </div>
                  <div className="border border-[var(--color-line)] bg-[var(--color-background)] p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-accent)]">
                      Conversions
                    </p>
                    <p className="mt-2 text-2xl font-semibold">{data.referral.conversions}</p>
                  </div>
                  <div className="border border-[var(--color-line)] bg-[var(--color-background)] p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-accent)]">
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
                  className="rounded-md bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-white"
                >
                  Generate referral code
                </button>
              </form>
            )}
          </section>
        </div>
      </main>
    </PublicSiteShell>
  );
}
