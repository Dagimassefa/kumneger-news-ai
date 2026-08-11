import { logoutEditorialUser } from "@/app/editorial/actions";
import type { EditorialSessionUser } from "@/lib/editorial-session";

const navItems = [
  { href: "/editorial", label: "Dashboard" },
  { href: "/editorial/articles", label: "Articles" },
  { href: "/editorial/taxonomy", label: "Taxonomy" },
  { href: "/editorial/analytics", label: "Analytics" }
];

export function EditorialDashboardShell({
  title,
  eyebrow,
  user,
  children
}: {
  title: string;
  eyebrow: string;
  user: EditorialSessionUser;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(200,139,74,0.12),transparent_22%),radial-gradient(circle_at_top_right,rgba(111,142,132,0.12),transparent_18%),linear-gradient(180deg,#1b252a_0%,#223037_100%)] text-[var(--color-paper)]">
      <div className="mx-auto max-w-7xl px-6 py-8 lg:px-10">
        <header className="rounded-[2rem] border border-white/10 bg-[rgba(10,15,18,0.34)] p-5 shadow-[var(--shadow-strong)] backdrop-blur-md">
          <div className="flex flex-col gap-5 border-b border-white/8 pb-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-[1.25rem] border border-[var(--color-gold)]/25 bg-[rgba(200,139,74,0.12)] text-lg font-semibold text-[var(--color-gold-soft)]">
                KM
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-[var(--color-gold)]">{eyebrow}</p>
                <p className="mt-2 text-sm text-[var(--color-mist)]">Editorial workspace</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="rounded-full border border-white/10 bg-black/15 px-4 py-2 text-sm text-[var(--color-mist)]">
                <span className="font-medium text-[var(--color-paper)]">{user.displayName}</span>
                <span className="mx-2 text-white/20">|</span>
                <span className="capitalize">{user.role.replaceAll("_", " ")}</span>
              </div>
              <form action={logoutEditorialUser}>
                <button
                  type="submit"
                  className="rounded-full border border-[var(--color-gold)]/30 px-4 py-2 text-sm font-medium text-[var(--color-gold-soft)] transition hover:bg-[var(--color-gold)]/10"
                >
                  Sign out
                </button>
              </form>
            </div>
          </div>

          <div className="mt-5 grid gap-6 xl:grid-cols-[1.2fr_0.8fr]">
            <div className="max-w-4xl">
              <h1 className="max-w-4xl text-4xl font-semibold leading-[1.02] text-balance lg:text-6xl">
                {title}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-[var(--color-mist)]">
                A cleaner editorial workspace for assigning, reviewing, scheduling, and publishing
                stories with better visibility across the newsroom.
              </p>
            </div>

            <div className="flex flex-col gap-4 xl:items-end">
              <nav className="flex flex-wrap gap-2 xl:justify-end">
                {navItems.map((item, index) => (
                  <a
                    key={item.href}
                    href={item.href}
                    className={`rounded-full border px-4 py-2 text-sm transition ${
                      index === 0
                        ? "border-[var(--color-gold)]/30 bg-[rgba(200,139,74,0.14)] text-[var(--color-paper)]"
                        : "border-white/10 bg-white/4 text-[var(--color-mist)] hover:border-[var(--color-gold)]/30 hover:bg-[var(--color-gold)]/10 hover:text-[var(--color-paper)]"
                    }`}
                  >
                    {item.label}
                  </a>
                ))}
              </nav>

              <div className="grid w-full gap-3 sm:grid-cols-2 xl:max-w-md">
                <div className="rounded-[1.25rem] border border-white/8 bg-black/12 px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--color-mist)]">Workspace</p>
                  <p className="mt-2 text-sm font-medium text-[var(--color-paper)]">Editorial command center</p>
                </div>
                <div className="rounded-[1.25rem] border border-white/8 bg-black/12 px-4 py-3">
                  <p className="text-xs uppercase tracking-[0.18em] text-[var(--color-mist)]">Access</p>
                  <p className="mt-2 text-sm font-medium capitalize text-[var(--color-paper)]">
                    {user.role.replaceAll("_", " ")}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </header>

        <div className="py-8">{children}</div>
      </div>
    </main>
  );
}
