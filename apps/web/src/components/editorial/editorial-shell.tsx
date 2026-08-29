import { logoutEditorialUser } from "@/app/editorial/actions";
import type { EditorialSessionUser } from "@/lib/editorial-session";

const navGroups = [
  {
    label: "Overview",
    items: [{ href: "/editorial", label: "Dashboard", description: "Newsroom health and workflow" }]
  },
  {
    label: "Publishing",
    items: [
      { href: "/editorial/articles", label: "Articles", description: "Drafts, review, and release queue" },
      { href: "/editorial/articles/new", label: "New article", description: "Open a new story draft" },
      { href: "/editorial/taxonomy", label: "Taxonomy", description: "Categories, tags, and structure" }
    ]
  },
  {
    label: "Ingestion",
    items: [
      { href: "/editorial/sources", label: "Sources", description: "Configure scraped feeds and thresholds" },
      { href: "/editorial/review-queue", label: "Review queue", description: "Scraped stories awaiting a decision" }
    ]
  },
  {
    label: "Performance",
    items: [
      { href: "/editorial/analytics", label: "Analytics", description: "Audience, reach, and engagement" },
      { href: "/editorial/billing", label: "Billing", description: "Plans, subscriptions, and access" }
    ]
  },
  {
    label: "Access",
    items: [
      { href: "/editorial/setup", label: "Setup", description: "Roles, bootstrap, and user access" }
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
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-6 px-4 py-4 lg:h-screen lg:overflow-hidden lg:px-6">
        <aside className="hidden w-[290px] shrink-0 rounded-[2rem] border border-white/10 bg-[rgba(11,16,19,0.82)] shadow-[var(--shadow-strong)] backdrop-blur lg:block lg:h-[calc(100vh-2rem)] lg:overflow-hidden">
          <div className="flex h-full flex-col p-4">
            <div className="border-b border-white/10 pb-4">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-[1.15rem] border border-[var(--color-gold)]/25 bg-[rgba(200,139,74,0.12)] text-base font-semibold text-[var(--color-gold-soft)]">
                  KM
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.35em] text-[var(--color-gold)]">{eyebrow}</p>
                  <h1 className="mt-1.5 text-base font-semibold text-[var(--color-paper)]">Editorial Workspace</h1>
                </div>
              </div>
              <p className="mt-3 text-sm leading-6 text-[var(--color-mist)]">
                One operating surface for planning coverage, moving stories through review, and publishing with confidence.
              </p>
            </div>

            <nav className="editorial-scroll editorial-fade-scroll mt-4 min-h-0 flex-1 space-y-5 overflow-y-auto pr-2">
              {navGroups.map((group) => (
                <div key={group.label}>
                  <p className="text-[11px] uppercase tracking-[0.28em] text-[var(--color-gold)]">
                    {group.label}
                  </p>
                  <div className="mt-2.5 space-y-2">
                    {group.items.map((item) => {
                      const active = isActiveNavItem(item.href, currentPath);

                      return (
                        <a
                          key={item.href}
                          href={item.href}
                          className={`block rounded-[1.25rem] border px-4 py-2.5 transition ${
                            active
                              ? "border-[var(--color-gold)]/30 bg-[rgba(200,139,74,0.14)] shadow-[0_12px_30px_rgba(200,139,74,0.08)]"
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

            <div className="mt-4 space-y-3 border-t border-white/10 pt-4">
              <div className="rounded-[1.35rem] border border-white/10 bg-black/20 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-mist)]">Signed in</p>
                <p className="mt-3 text-sm font-medium text-[var(--color-paper)]">{user.displayName}</p>
                <p className="mt-1 text-xs uppercase tracking-[0.14em] text-[var(--color-gold-soft)]">
                  {user.role.replaceAll("_", " ")}
                </p>
              </div>
              <form action={logoutEditorialUser}>
                <button
                  type="submit"
                  className="w-full rounded-[1rem] border border-[var(--color-gold)]/30 px-4 py-2.5 text-sm font-medium text-[var(--color-gold-soft)] transition hover:bg-[var(--color-gold)]/10"
                >
                  Sign out
                </button>
              </form>
            </div>
          </div>
        </aside>

        <div className="min-w-0 flex-1 lg:max-h-[calc(100vh-2rem)]">
          <div className="rounded-[2rem] border border-white/10 bg-[rgba(11,16,19,0.58)] shadow-[var(--shadow-strong)] backdrop-blur-md lg:flex lg:h-full lg:flex-col lg:overflow-hidden">
            <div className="relative z-10 border-b border-white/10 bg-[linear-gradient(180deg,rgba(12,17,20,0.96),rgba(12,17,20,0.88))] px-5 py-4 backdrop-blur-xl lg:sticky lg:top-0 lg:px-7 lg:py-5">
              <div className="pointer-events-none absolute inset-x-0 bottom-0 h-8 bg-[linear-gradient(180deg,rgba(12,17,20,0),rgba(12,17,20,0.4))]" />
              <div className="relative flex flex-col gap-4">
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
                <div className="max-w-4xl">
                  <p className="text-xs uppercase tracking-[0.35em] text-[var(--color-gold)]">{eyebrow}</p>
                  <h1 className="mt-2 max-w-4xl text-3xl font-semibold leading-tight text-balance lg:text-[3.5rem]">
                    {title}
                  </h1>
                  <p className="mt-3 max-w-3xl text-sm leading-6 text-[var(--color-mist)]">
                    {summary ??
                      "Operate the newsroom from one place with clear workflow visibility, concrete content actions, and fewer dead ends."}
                  </p>
                </div>

                <div className="flex flex-col gap-2 lg:items-end">
                  <div className="flex flex-wrap gap-2 lg:hidden">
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

              {actions ? <div className="flex flex-wrap gap-2">{actions}</div> : null}
            </div>
            </div>

            <div className="editorial-scroll editorial-fade-scroll px-5 pb-5 pt-5 lg:min-h-0 lg:flex-1 lg:overflow-y-auto lg:px-7 lg:pb-7">
              {children}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
