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
      { href: "/editorial/taxonomy", label: "Taxonomy", description: "Categories, tags, and structure" },
      { href: "/editorial/ads", label: "Advertisements", description: "Sidebar ads, links, and clicks" }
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

  if (itemHref === "/editorial/articles" && resolvedPath === "/editorial/articles/new") return false;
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
  const canManage = user.role === "admin" || user.role === "managing_editor";
  const visibleGroups = navGroups.map(group => ({
    ...group,
    items: group.items.filter(item => (canManage || !["/editorial/ads", "/editorial/billing"].includes(item.href)) && (user.role !== "writer" || item.href !== "/editorial/analytics"))
  })).filter(group => group.items.length > 0);
  const navigation = <nav aria-label="Newsroom navigation" className="space-y-5">{visibleGroups.map(group => <div key={group.label}><p className="px-3 text-xs font-bold uppercase tracking-wider text-gray-500">{group.label}</p><div className="mt-2 space-y-1">{group.items.map(item => { const active = isActiveNavItem(item.href, currentPath); return <a key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`block rounded-md px-3 py-2.5 text-sm font-medium ${active ? "bg-red-50 text-[#920a04]" : "text-gray-700 hover:bg-gray-100"}`}>{item.label}</a>; })}</div></div>)}</nav>;
  return (
    <main className="min-h-screen bg-[#f8f9fb] text-[#171717] lg:flex">
      <aside className="hidden w-60 shrink-0 border-r border-gray-200 bg-white lg:flex lg:min-h-screen lg:flex-col">
        <a href="/editorial" className="display-font border-b border-gray-200 px-6 py-5 text-3xl font-bold text-[#b30d05]">Kumneger</a>
        <div className="flex-1 px-3 py-6">{navigation}</div>
        <div className="border-t border-gray-200 p-4"><p className="text-sm font-semibold">{user.displayName}</p><p className="mt-1 text-xs capitalize text-gray-500">{user.role.replaceAll("_", " ")}</p><form action={logoutEditorialUser}><button type="submit" className="mt-3 min-h-11 text-sm font-semibold text-[#920a04]">Sign out</button></form></div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="border-b border-gray-200 bg-white px-5 py-4 lg:px-8">
          <div className="flex items-center justify-between gap-4"><a href="/editorial" className="display-font text-2xl font-bold text-[#b30d05] lg:hidden">Kumneger</a><p className="hidden text-sm text-gray-500 lg:block">Workspace / {eyebrow}</p><span className="text-sm text-gray-600">{user.displayName}</span></div>
          <details className="mt-3 lg:hidden"><summary className="cursor-pointer py-2 text-sm font-semibold">Newsroom navigation</summary><div className="border-t border-gray-200 py-4">{navigation}<form action={logoutEditorialUser}><button type="submit" className="mt-4 min-h-11 px-3 text-sm font-semibold text-[#920a04]">Sign out</button></form></div></details>
        </header>
        <div className="px-5 py-6 lg:px-8"><div className="mb-6 flex flex-wrap items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wider text-[#920a04]">{eyebrow}</p><h1 className="mt-2 text-2xl font-bold leading-tight lg:text-3xl">{title}</h1>{summary ? <p className="mt-2 max-w-3xl text-sm leading-6 text-gray-600">{summary}</p> : null}</div>{actions ? <div className="editorial-actions flex flex-wrap gap-2">{actions}</div> : null}</div>
          <div className="editorial-content min-w-0">{children}</div>
        </div>
      </div>
    </main>
  );
}
