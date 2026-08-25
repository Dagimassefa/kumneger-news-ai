import { MobileMenu } from "./mobile-menu";
import { PublicNavLinks } from "./public-nav-links";
import { ReaderAccountNav } from "./reader-account-nav";
import { SiteFooter } from "./site-footer";

type NavLink = {
  href: string;
  label: string;
};

const navLinks: NavLink[] = [
  { href: "/", label: "Home" },
  { href: "/stories", label: "Stories" },
  { href: "/subscribe", label: "Membership" },
  { href: "/editorial", label: "Editorial" }
];

export function PublicSiteShell({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <div className="page-shell flex min-h-screen flex-col bg-[var(--color-background)] text-[var(--color-ink)]">
      <div className="ambient-orb ambient-orb-left" />
      <div className="ambient-orb ambient-orb-right" />

      <header className="sticky top-0 z-30 border-b border-[var(--color-line)] bg-[rgba(247,243,235,0.82)] backdrop-blur-xl">
        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4 lg:px-10">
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

          <PublicNavLinks navLinks={navLinks} />

          <div className="flex items-center gap-3">
            <a
              href="/stories"
              className="hidden rounded-full border border-[var(--color-line-strong)] px-4 py-2 text-sm font-medium text-[var(--color-ink)] transition hover:bg-white lg:inline-flex"
            >
              Explore stories
            </a>
            <ReaderAccountNav />
            <a
              href="/subscribe"
              className="hidden rounded-full bg-[var(--color-accent)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--color-accent-strong)] lg:inline-flex"
            >
              Become a member
            </a>
            <MobileMenu navLinks={navLinks} accountSlot={<ReaderAccountNav variant="mobile" />} />
          </div>
        </div>
      </header>

      <div className="flex-1">{children}</div>

      <SiteFooter />
    </div>
  );
}
