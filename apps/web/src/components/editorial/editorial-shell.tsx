import { logoutEditorialUser } from "@/app/editorial/actions";
import type { EditorialSessionUser } from "@/lib/editorial-session";

const navGroups = [
  {
    label: "Overview",
    items: [{ href: "/editorial", label: "Dashboard", description: "Queue, activity, and status" }]
  },
  {
    label: "Content",
    items: [
      { href: "/editorial/articles", label: "Articles", description: "Drafts, reviews, and publishing" },
      { href: "/editorial/articles/new", label: "New article", description: "Create a fresh story draft" },
      { href: "/editorial/taxonomy", label: "Taxonomy", description: "Categories and tags" }
    ]
  },
  {
    label: "Insights",
    items: [
      { href: "/editorial/analytics", label: "Analytics", description: "Audience and revenue signals" },
      { href: "/editorial/billing", label: "Billing", description: "Subscriptions and overrides" }
    ]
  },
  {
    label: "Access",
    items: [
      { href: "/editorial/setup", label: "Setup", description: "Bootstrap admin and register users" }
    ]
  }
];

function isActiveNavItem(itemHref: string, currentPath?: string) {
  const resolvedPath = currentPath ?? "";

  if (itemHref === "/editorial") {
    return resolvedPath === "/editorial";
  }

  return resolvedPath === itemHref || resolvedPath.startsWith(`${itemHref}/`);
}

export function EditorialShell({
  title,
  eyebrow,
  user,
  currentPath = "",
  summary,
  actions,
  children
}: {
  title: string;
  eyebrow: string;
  user: EditorialSessionUser;
  currentPath?: string;
  summary?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(200,139,74,0.12),transparent_24%),radial-gradient(circle_at_bottom_right,rgba(95,96,64,0.14),transparent_18%),linear-gradient(180deg,#162026_0%,#1d2b32_100%)] text-[var(--color-paper)]">
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-6 px-4 py-4 lg:px-6">
        <aside className="hidden w-[300px] shrink-0 flex-col rounded-[2rem] border border-white/10 bg-[rgba(11,16,19,0.82)] p-5 shadow-[var(--shadow-strong)] backdrop-blur lg:flex">
          <div className="border-b border-white/10 pb-5">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-[1.35rem] border border-[var(--color-gold)]/25 bg-[rgba(200,139,74,0.12)] text-lg font-semibold text-[var(--color-gold-soft)]">
                KM
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.35em] text-[var(--color-gold)]">{eyebrow}</p>
                <h1 className="mt-2 text-lg font-semibold text-[var(--color-paper)]">Editorial Admin</h1>
              </div>
            </div>
            <p className="mt-4 text-sm leading-6 text-[var(--color-mist)]">
              Real newsroom controls for writing, review, scheduling, publishing, and taxonomy.
            </p>
          </div>

          <nav className="mt-6 space-y-6">
            {navGroups.map((group) => (
              <div key={group.label}>
                <p className="text-[11px] uppercase tracking-[0.28em] text-[var(--color-gold)]">
                  {group.label}
                </p>
                <div className="mt-3 space-y-2">
                  {group.items.map((item) => {
                    const active = isActiveNavItem(item.href, currentPath);

                    return (
                      <a
                        key={item.href}
                        href={item.href}
                        className={`block rounded-[1.35rem] border px-4 py-3 transition ${
                          active
                            ? "border-[var(--color-gold)]/30 bg-[rgba(200,139,74,0.14)]"
                            : "border-white/8 bg-white/4 hover:border-white/20 hover:bg-white/6"
                        }`}
                      >
                        <p className="text-sm font-medium text-[var(--color-paper)]">{item.label}</p>
                        <p className="mt-1 text-xs leading-5 text-[var(--color-mist)]">
                          {item.description}
                        </p>
                      </a>
                    );
                  })}
                </div>
              </div>
            ))}
          </nav>

          <div className="mt-auto space-y-4 pt-8">
            <div className="rounded-[1.5rem] border border-white/10 bg-black/20 p-4">
              <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-mist)]">Signed in</p>
              <p className="mt-3 text-sm font-medium text-[var(--color-paper)]">{user.displayName}</p>
              <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[var(--color-gold-soft)]">
                {user.role.replaceAll("_", " ")}
              </p>
            </div>
            <form action={logoutEditorialUser}>
              <button
                type="submit"
                className="w-full rounded-[1.1rem] border border-[var(--color-gold)]/30 px-4 py-3 text-sm font-medium text-[var(--color-gold-soft)] transition hover:bg-[var(--color-gold)]/10"
              >
                Sign out
              </button>
            </form>
          </div>
        </aside>

        <div className="flex-1">
          <div className="rounded-[2rem] border border-white/10 bg-[rgba(11,16,19,0.58)] p-5 shadow-[var(--shadow-strong)] backdrop-blur-md lg:p-7">
            <div className="flex flex-col gap-6 border-b border-white/10 pb-6">
              <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-4xl">
                  <p className="text-xs uppercase tracking-[0.35em] text-[var(--color-gold)]">{eyebrow}</p>
                  <h1 className="mt-3 max-w-4xl text-4xl font-semibold leading-tight text-balance lg:text-5xl">
                    {title}
                  </h1>
                  <p className="mt-4 max-w-3xl text-sm leading-7 text-[var(--color-mist)]">
                    {summary ??
                      "Operate the newsroom from one place with clear workflow visibility, concrete content actions, and fewer dead ends."}
                  </p>
                </div>

                <div className="flex flex-col gap-3 lg:items-end">
                  <div className="flex flex-wrap gap-3 lg:hidden">
                    {navGroups.flatMap((group) => group.items).map((item) => {
                      const active = isActiveNavItem(item.href, currentPath);

                      return (
                        <a
                          key={item.href}
                          href={item.href}
                          className={`rounded-full border px-4 py-2 text-sm transition ${
                            active
                              ? "border-[var(--color-gold)]/30 bg-[rgba(200,139,74,0.14)] text-[var(--color-paper)]"
                              : "border-white/10 text-[var(--color-mist)] hover:border-white/20 hover:text-[var(--color-paper)]"
                          }`}
                        >
                          {item.label}
                        </a>
                      );
                    })}
                  </div>

                  <div className="rounded-full border border-white/10 bg-black/18 px-4 py-2 text-sm text-[var(--color-mist)]">
                    <span className="font-medium text-[var(--color-paper)]">{user.displayName}</span>
                    <span className="mx-2 text-white/20">|</span>
                    <span className="capitalize">{user.role.replaceAll("_", " ")}</span>
                  </div>
                </div>
              </div>

              {actions ? <div className="flex flex-wrap gap-3">{actions}</div> : null}
            </div>

            <div className="pt-6">{children}</div>
          </div>
        </div>
      </div>
    </main>
  );
}
