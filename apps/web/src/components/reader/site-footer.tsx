const exploreLinks = [
  { href: "/", label: "Home" },
  { href: "/stories", label: "Stories" },
  { href: "/subscribe", label: "Membership plans" }
];

const accountLinks = [
  { href: "/account/login", label: "Reader sign in" },
  { href: "/subscribe", label: "Become a member" },
  { href: "/editorial", label: "Editorial workspace" }
];

export function SiteFooter() {
  return (
    <footer className="border-t border-[var(--color-line)] bg-[var(--color-background-strong)]">
      <div className="mx-auto max-w-7xl px-6 py-12 lg:px-10">
        <div className="grid gap-10 md:grid-cols-[1.3fr_0.85fr_0.85fr_1fr]">
          <div>
            <a href="/" className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-accent)]/25 bg-white/80 text-sm font-semibold text-[var(--color-accent)]">
                KM
              </span>
              <div>
                <p className="text-[11px] uppercase tracking-[0.35em] text-[var(--color-accent)]">
                  Kumneger Media
                </p>
                <p className="display-font text-xl leading-none text-[var(--color-ink)]">
                  Reader Platform
                </p>
              </div>
            </a>
            <p className="mt-4 max-w-sm text-sm leading-7 text-[var(--color-ink-muted)]">
              Independent reporting with a metered reading model: sample freely, then subscribe when
              a story is worth paying for.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-soft)]">
              Explore
            </p>
            <ul className="mt-4 space-y-3 text-sm">
              {exploreLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-[var(--color-ink-muted)] transition hover:text-[var(--color-accent)]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-soft)]">
              Account
            </p>
            <ul className="mt-4 space-y-3 text-sm">
              {accountLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="text-[var(--color-ink-muted)] transition hover:text-[var(--color-accent)]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-ink-soft)]">
              Get in touch
            </p>
            <ul className="mt-4 space-y-3 text-sm">
              <li>
                <a
                  href="mailto:team@kumnegermedia.com"
                  className="text-[var(--color-ink-muted)] transition hover:text-[var(--color-accent)]"
                >
                  team@kumnegermedia.com
                </a>
              </li>
              <li className="text-[var(--color-ink-muted)]">Payments processed via Chapa</li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-2 border-t border-[var(--color-line)] pt-6 text-xs text-[var(--color-ink-soft)] md:flex-row md:items-center md:justify-between">
          <p>© {new Date().getFullYear()} Kumneger Media. All rights reserved.</p>
          <p>Built for readers who want more than the scroll.</p>
        </div>
      </div>
    </footer>
  );
}
