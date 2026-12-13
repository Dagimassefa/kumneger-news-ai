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

      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">Skip to main content</a>
      <header className="relative z-30 border-b border-[var(--color-line)] bg-white">
        <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-6 px-6 py-4 lg:px-10">
          <a href="/" className="display-font text-4xl font-bold leading-none text-[var(--color-accent)] sm:text-5xl" aria-label="Kumneger Media home">
            Kumneger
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

      <div id="main-content" className="flex-1" tabIndex={-1}>{children}</div>

      <SiteFooter />
    </div>
  );
}
