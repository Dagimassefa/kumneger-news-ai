export type EditorialStatus = "draft" | "in_review" | "scheduled" | "published";
export type EditorialAccess = "metered" | "free" | "subscriber_only";

export const editorialStats = [
  { label: "Total articles", value: "148", note: "+12 this week" },
  { label: "In review", value: "19", note: "4 waiting on editor notes" },
  { label: "Scheduled", value: "11", note: "Next publish at 18:30 EAT" },
  { label: "Featured stories", value: "6", note: "Homepage and section pins" }
];

export const editorialQueue = [
  {
    title: "Draft",
    count: 28,
    items: ["Election explainer refresh", "Addis housing market analysis"]
  },
  {
    title: "Review",
    count: 19,
    items: ["Red Sea briefing", "Diaspora banking guide"]
  },
  {
    title: "Scheduled",
    count: 11,
    items: ["Weekend interview package", "Morning economy bulletin"]
  },
  {
    title: "Published",
    count: 90,
    items: ["Top stories", "Most read", "Premium analysis"]
  }
];

export const editorialArticles = [
  {
    id: "art-1001",
    headline: "Ethiopia trade corridor reform: what changes for importers and exporters",
    status: "in_review" as EditorialStatus,
    access: "metered" as EditorialAccess,
    author: "Meron Bekele",
    updatedAt: "August 3, 2026",
    published: "Not published",
    tags: ["Economy", "Policy", "Trade"],
    category: "Business",
    featured: true
  },
  {
    id: "art-1002",
    headline: "Why the next generation of readers pays for trust, not just speed",
    status: "draft" as EditorialStatus,
    access: "subscriber_only" as EditorialAccess,
    author: "Samuel Tadesse",
    updatedAt: "August 2, 2026",
    published: "Not published",
    tags: ["Media", "Analysis"],
    category: "Opinion",
    featured: false
  },
  {
    id: "art-1003",
    headline: "Inside Addis startup growth: founders navigate FX pressure and talent demand",
    status: "scheduled" as EditorialStatus,
    access: "metered" as EditorialAccess,
    author: "Liya Zerihun",
    updatedAt: "August 1, 2026",
    published: "Scheduled — not yet live",
    tags: ["Startups", "Economy", "Tech"],
    category: "Technology",
    featured: true
  },
  {
    id: "art-1004",
    headline: "Arts, memory, and identity in a bilingual storytelling strategy",
    status: "published" as EditorialStatus,
    access: "free" as EditorialAccess,
    author: "Rahel Gebru",
    updatedAt: "July 31, 2026",
    published: "July 31, 2026, 9:15 AM",
    tags: ["Culture", "Language"],
    category: "Culture",
    featured: false
  }
];

export const taxonomyHighlights = {
  categories: ["Politics", "Business", "Culture", "Technology", "Opinion", "Diaspora"],
  tags: ["Elections", "Addis Ababa", "Economy", "Explainer", "Premium", "Interview"],
  aiSuggestions: ["Governance", "Public service reform", "Investor confidence"]
};
