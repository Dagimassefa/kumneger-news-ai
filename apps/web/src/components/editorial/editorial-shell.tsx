import { logoutEditorialUser } from "@/app/editorial/actions";
import type { EditorialSessionUser } from "@/lib/editorial-session";

const navItems = [
  { href: "/editorial", label: "Dashboard" },
  { href: "/editorial/articles", label: "Articles" },
  { href: "/editorial/taxonomy", label: "Taxonomy" },
  { href: "/editorial/analytics", label: "Analytics" }
];

export function EditorialShell({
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
    <main className="min-h-screen bg-[var(--color-ink)] text-[var(--color-paper)]">
      <div className="mx-auto max-w-7xl px-6 py-8 lg:px-10">
        <header className="flex flex-col gap-6 border-b border-white/10 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.35em] text-[var(--color-gold)]">{eyebrow}</p>
            <h1 className="mt-3 max-w-4xl text-4xl font-semibold leading-tight lg:text-6xl">{title}</h1>
          </div>
          <div className="flex flex-col items-start gap-4 lg:items-end">
            <nav className="flex flex-wrap gap-3">
              {navItems.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="rounded-full border border-white/10 px-4 py-2 text-sm text-[var(--color-mist)] transition hover:border-white/30 hover:text-white"
                >
                  {item.label}
                </a>
              ))}
            </nav>
            <div className="flex flex-wrap items-center gap-3">
              <span className="rounded-full border border-white/10 px-4 py-2 text-sm text-[var(--color-mist)]">
                {user.displayName} · {user.role.replaceAll("_", " ")}
              </span>
              <form action={logoutEditorialUser}>
                <button
                  type="submit"
                  className="rounded-full border border-[var(--color-gold)]/30 px-4 py-2 text-sm text-[var(--color-gold-soft)] transition hover:bg-[var(--color-gold)]/10"
                >
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </header>

        <div className="py-10">{children}</div>
      </div>
    </main>
  );
}
