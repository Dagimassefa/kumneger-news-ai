import { bootstrapEditorialAdmin, registerEditorialUser } from "./actions";

function getMessage(created?: string, error?: string) {
  if (created === "user") {
    return "Editorial user registered successfully.";
  }

  if (created === "admin") {
    return "Admin bootstrap completed successfully.";
  }

  if (error === "offline") {
    return "The auth API is offline right now. Start the backend and retry.";
  }

  if (error) {
    return "That auth action could not be completed.";
  }

  return null;
}

export default async function EditorialSetupPage({
  searchParams
}: {
  searchParams?: Promise<{ created?: string; error?: string }>;
}) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const message = getMessage(resolvedSearchParams?.created, resolvedSearchParams?.error);
  const isError = Boolean(resolvedSearchParams?.error);

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(200,139,74,0.12),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(95,96,64,0.14),transparent_18%),linear-gradient(180deg,#162026_0%,#1d2b32_100%)] text-[var(--color-paper)]">
      <div className="mx-auto max-w-6xl px-6 py-10 lg:px-10">
        <header className="rounded-[2rem] border border-white/10 bg-[rgba(11,16,19,0.58)] p-7 shadow-[var(--shadow-strong)]">
          <p className="text-xs uppercase tracking-[0.35em] text-[var(--color-gold)]">
            Editorial Setup
          </p>
          <h1 className="mt-3 text-4xl font-semibold lg:text-5xl">
            Bootstrap admins and register newsroom users.
          </h1>
          <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--color-mist)]">
            This page fronts the auth APIs that create editorial accounts. Use bootstrap once
            for the first admin, then use register for writers, editors, and managing editors.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <a
              href="/editorial/login"
              className="rounded-full border border-white/12 px-5 py-3 text-sm text-[var(--color-mist)] transition hover:border-white/25 hover:text-[var(--color-paper)]"
            >
              Go to login
            </a>
          </div>
        </header>

        {message ? (
          <div
            className={`mt-6 rounded-[1.5rem] px-5 py-4 text-sm ${
              isError
                ? "border border-amber-400/25 bg-amber-300/10 text-[var(--color-paper)]"
                : "border border-emerald-400/25 bg-emerald-300/10 text-[var(--color-paper)]"
            }`}
          >
            {message}
          </div>
        ) : null}

        <div className="mt-6 grid gap-6 lg:grid-cols-2">
          <section className="rounded-[2rem] border border-white/10 bg-[rgba(11,16,19,0.58)] p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">
              Register user
            </p>
            <form action={registerEditorialUser} className="mt-5 space-y-4">
              <input
                name="displayName"
                required
                placeholder="Display name"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              />
              <input
                type="email"
                name="email"
                required
                placeholder="Email"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              />
              <input
                type="password"
                name="password"
                required
                placeholder="Password"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              />
              <select
                name="requestedRole"
                defaultValue="writer"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              >
                <option value="writer">Writer</option>
                <option value="editor">Editor</option>
                <option value="managing_editor">Managing editor</option>
                <option value="admin">Admin</option>
              </select>
              <button
                type="submit"
                className="rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)]"
              >
                Register user
              </button>
            </form>
          </section>

          <section className="rounded-[2rem] border border-[var(--color-gold)]/20 bg-[linear-gradient(180deg,rgba(228,182,77,0.12),rgba(23,29,37,0.95))] p-6">
            <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold)]">
              Bootstrap admin
            </p>
            <form action={bootstrapEditorialAdmin} className="mt-5 space-y-4">
              <input
                name="displayName"
                required
                placeholder="Admin display name"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              />
              <input
                type="email"
                name="email"
                required
                placeholder="Admin email"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              />
              <input
                type="password"
                name="password"
                required
                placeholder="Password"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              />
              <input
                name="bootstrapKey"
                required
                placeholder="Bootstrap key"
                className="w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40"
              />
              <button
                type="submit"
                className="rounded-full border border-[var(--color-gold)]/30 px-5 py-3 text-sm font-medium text-[var(--color-gold-soft)] transition hover:bg-[var(--color-gold)]/10"
              >
                Bootstrap admin
              </button>
            </form>
          </section>
        </div>
      </div>
    </main>
  );
}
