import { redirect } from "next/navigation";
import { PublicSiteShell } from "@/components/reader/public-site-shell";
import { ReaderLoginForm } from "@/components/reader/reader-login-form";
import { getReaderAccount } from "@/lib/reader/reader-auth-session";

export default async function ReaderLoginPage({
  searchParams
}: {
  searchParams?: Promise<{ redirectTo?: string }>;
}) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const redirectTo = resolvedSearchParams?.redirectTo || "/stories";
  const account = await getReaderAccount();

  if (account) {
    redirect(redirectTo);
  }

  return (
    <PublicSiteShell>
      <main className="mx-auto max-w-lg px-6 py-16 lg:px-10">
        <p className="text-xs uppercase tracking-[0.35em] text-[var(--color-accent)]">
          Member Sign In
        </p>
        <h1 className="display-font mt-4 text-4xl leading-[0.98] text-[var(--color-ink)]">
          Welcome back, reader.
        </h1>
        <p className="mt-4 text-sm leading-7 text-[var(--color-ink-muted)]">
          Sign in with the email and password you set when you subscribed to unlock full access to
          subscriber-only stories.
        </p>

        <div className="mt-8 rounded-[2rem] border border-[var(--color-line)] bg-[linear-gradient(180deg,rgba(255,255,255,0.8),rgba(244,235,223,0.88))] p-7 shadow-[var(--shadow-strong)]">
          <ReaderLoginForm redirectTo={redirectTo} />
        </div>

        <p className="mt-6 text-sm text-[var(--color-ink-muted)]">
          Not a member yet?{" "}
          <a href="/subscribe" className="font-medium text-[var(--color-accent)] hover:underline">
            Subscribe to Kumneger Media
          </a>
          .
        </p>
      </main>
    </PublicSiteShell>
  );
}
