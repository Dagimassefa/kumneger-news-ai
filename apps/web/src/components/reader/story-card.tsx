type StoryCardProps = {
  access: string;
  authorName: string;
  category: string;
  eyebrow?: string;
  href: string;
  headline: string;
  summary: string;
  heroImageUrl?: string | null;
};

export function StoryCard({
  access,
  authorName,
  category,
  eyebrow,
  href,
  headline,
  summary,
  heroImageUrl
}: StoryCardProps) {
  return (
    <article className="group overflow-hidden rounded-[2rem] border border-[var(--color-line)] bg-[var(--color-surface)] shadow-[var(--shadow-soft)] transition duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-strong)]">
      <a href={href} className="block aspect-[16/9] overflow-hidden bg-[var(--color-line)]">
        {heroImageUrl ? (
          <img
            src={heroImageUrl}
            alt=""
            className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[linear-gradient(135deg,rgba(41,90,86,0.16),rgba(191,132,58,0.16))]">
            <span className="text-xs uppercase tracking-[0.3em] text-[var(--color-ink-soft)]">
              {category}
            </span>
          </div>
        )}
      </a>

      <div className="p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            {eyebrow ? (
              <p className="text-[11px] uppercase tracking-[0.24em] text-[var(--color-accent)]">
                {eyebrow}
              </p>
            ) : null}
            <p className="mt-2 text-xs uppercase tracking-[0.22em] text-[var(--color-ink-soft)]">
              {category} · {access.replaceAll("_", " ")}
            </p>
          </div>
          <span className="rounded-full border border-[var(--color-line)] px-3 py-1 text-xs font-medium text-[var(--color-ink-muted)]">
            {authorName}
          </span>
        </div>

        <h2 className="display-font mt-5 text-3xl leading-tight text-[var(--color-ink)] transition group-hover:text-[var(--color-accent)]">
          {headline}
        </h2>
        <p className="mt-4 text-sm leading-7 text-[var(--color-ink-muted)]">{summary}</p>

        <div className="mt-6 flex items-center justify-between gap-4">
          <a
            href={href}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--color-ink)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--color-accent)]"
          >
            Read story
            <span aria-hidden="true">+</span>
          </a>
          <span className="text-sm text-[var(--color-ink-soft)]">Editorially curated</span>
        </div>
      </div>
    </article>
  );
}
