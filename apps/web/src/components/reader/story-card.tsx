type StoryCardFactCheck = {
  verdict: "supported" | "refuted" | "mixed" | "insufficient";
};

type StoryCardProps = {
  access: string;
  authorName: string;
  category: string;
  eyebrow?: string;
  href: string;
  headline: string;
  summary: string;
  heroImageUrl?: string | null;
  publishedAt?: string | null;
  factCheck?: StoryCardFactCheck | null;
};

function formatPublishedAt(value?: string | null) {
  if (!value) {
    return null;
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

const verdictCopy: Record<StoryCardFactCheck["verdict"], { label: string; className: string }> = {
  supported: { label: "Likely Supported", className: "border-[rgba(47,106,81,0.3)] bg-[var(--color-success-soft)] text-[var(--color-success)]" },
  refuted: { label: "Likely False", className: "border-[rgba(161,76,47,0.3)] bg-[var(--color-warning-soft)] text-[var(--color-accent)]" },
  mixed: { label: "Mixed Evidence", className: "border-[rgba(161,76,47,0.3)] bg-[var(--color-warning-soft)] text-[var(--color-accent)]" },
  insufficient: { label: "Unverified", className: "border-[var(--color-line)] bg-white/70 text-[var(--color-ink-soft)]" }
};

export function StoryCard({
  access,
  authorName,
  category,
  eyebrow,
  href,
  headline,
  summary,
  heroImageUrl,
  publishedAt,
  factCheck
}: StoryCardProps) {
  const publishedLabel = formatPublishedAt(publishedAt);
  const verdict = factCheck ? verdictCopy[factCheck.verdict] : null;
  return (
    <article className="group border-b border-[var(--color-line)] pb-6">
      <a href={href} className="block">
        {heroImageUrl ? <img src={heroImageUrl} alt="" loading="lazy" className="aspect-[16/9] w-full object-cover" /> : null}
        <p className="mt-4 text-xs font-bold uppercase tracking-wider text-[var(--color-accent)]">{eyebrow ?? category}</p>
        <h2 className="display-font mt-2 text-3xl font-bold leading-tight group-hover:text-[var(--color-accent)]">{headline}</h2>
        <p className="mt-2 text-sm leading-6 text-[var(--color-ink-muted)]">{summary}</p>
      </a>
      <p className="mt-3 text-xs text-[var(--color-ink-soft)]">By {authorName}{publishedLabel ? ` | ${publishedLabel}` : ""}{access !== "free" ? ` | ${access.replaceAll("_", " ")}` : ""}</p>
      {verdict ? <p className="mt-2 text-xs font-semibold">Fact check: {verdict.label}</p> : null}
    </article>
  );
}
