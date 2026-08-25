"use client";

import { usePathname } from "next/navigation";

type NavLink = {
  href: string;
  label: string;
};

export function isNavLinkActive(pathname: string, href: string) {
  if (href === "/") {
    return pathname === "/";
  }

  return pathname === href || pathname.startsWith(`${href}/`);
}

export function PublicNavLinks({ navLinks }: { navLinks: NavLink[] }) {
  const pathname = usePathname();

  return (
    <nav className="hidden items-center gap-2 rounded-full border border-[var(--color-line)] bg-white/70 p-2 lg:flex">
      {navLinks.map((link) => {
        const active = isNavLinkActive(pathname, link.href);

        return (
          <a
            key={link.href}
            href={link.href}
            aria-current={active ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              active
                ? "bg-[var(--color-accent)] text-white"
                : "text-[var(--color-ink-muted)] hover:bg-[var(--color-accent)] hover:text-white"
            }`}
          >
            {link.label}
          </a>
        );
      })}
    </nav>
  );
}
