import { LoginForm } from "./login-form";

export default function EditorialLoginPage() {
  return (
    <main className="min-h-screen bg-[var(--color-ink)] text-[var(--color-paper)]">
      <div className="mx-auto flex min-h-screen max-w-6xl items-center px-6 py-12 lg:px-10">
        <div className="grid w-full gap-10 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-[2.25rem] border border-white/10 bg-[var(--color-panel)] p-8 lg:p-10">
            <p className="text-xs uppercase tracking-[0.35em] text-[var(--color-gold)]">
              Kumneger Media Editorial
            </p>
            <h1 className="mt-4 max-w-2xl text-4xl font-semibold leading-tight lg:text-6xl">
              Protected newsroom access for writers, editors, and publishing leads.
            </h1>
            <p className="mt-5 max-w-xl text-sm leading-8 text-[var(--color-mist)]">
              Sign in to manage article workflows, taxonomy, and publishing controls. CMS access is now protected by editorial roles from the API.
            </p>
          </section>

          <section className="rounded-[2.25rem] border border-[var(--color-gold)]/20 bg-[linear-gradient(180deg,rgba(228,182,77,0.12),rgba(23,29,37,0.95))] p-8 lg:p-10">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">
              Sign in
            </p>
            <h2 className="mt-3 text-3xl font-semibold">Editorial session</h2>
            <p className="mt-4 text-sm leading-7 text-[var(--color-mist)]">
              Use an editorial account created through the auth API. If this is the first admin, bootstrap it on the backend first.
            </p>
            <LoginForm />
          </section>
        </div>
      </div>
    </main>
  );
}
