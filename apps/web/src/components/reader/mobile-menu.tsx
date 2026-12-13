"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { isNavLinkActive } from "./public-nav-links";

type NavLink = {
  href: string;
  label: string;
};

export function MobileMenu({
  navLinks,
  accountSlot
}: {
  navLinks: NavLink[];
  accountSlot: React.ReactNode;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === "Escape") setIsOpen(false); };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isOpen]);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label={isOpen ? "Close menu" : "Open menu"}
        aria-expanded={isOpen}
        aria-controls="public-mobile-navigation"
        onClick={() => setIsOpen((open) => !open)}
        className="flex h-11 w-11 items-center justify-center rounded-full border border-[var(--color-line-strong)] bg-white/80 text-[var(--color-ink)] transition hover:bg-white"
      >
        <span className="sr-only">Toggle navigation</span>
        {isOpen ? (
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
          </svg>
        )}
      </button>

      {isOpen ? (
        <div id="public-mobile-navigation" className="absolute inset-x-0 top-full border-b border-[var(--color-line)] bg-white px-6 py-6 shadow-[var(--shadow-strong)] backdrop-blur-xl">
          <nav className="flex flex-col gap-2">
            {navLinks.map((link) => {
              const active = isNavLinkActive(pathname, link.href);

              return (
                <a
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  onClick={() => setIsOpen(false)}
                  className={`rounded-[1rem] px-4 py-3 text-sm font-medium transition ${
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

          <div className="mt-5 flex flex-col gap-3 border-t border-[var(--color-line)] pt-5">
            {accountSlot}
            <a
              href="/subscribe"
              onClick={() => setIsOpen(false)}
              className="rounded-full bg-[var(--color-accent)] px-4 py-3 text-center text-sm font-semibold text-white transition hover:bg-[var(--color-accent-strong)]"
            >
              Become a member
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}
