import type { PublicAd } from "@/lib/ads-api";

export function AdSidebar({ ads }: { ads: PublicAd[] }) {
  if (ads.length === 0) {
    return null;
  }

  const publicApiUrl = process.env.NEXT_PUBLIC_API_URL;

  return (
    <aside aria-label="Advertisements" className="space-y-8">
      {ads.map((ad) => (
        <figure key={ad.id}>
          <p className="mb-2 text-[10px] uppercase tracking-[0.28em] text-[var(--color-ink-soft)]">
            Advertisement
          </p>
          <a
            href={ad.targetUrl}
            target="_blank"
            rel="sponsored noopener noreferrer"
            // The browser sends a background POST here on click, so the redirect is never slowed down.
            ping={publicApiUrl ? `${publicApiUrl}/api/ads/${ad.id}/click` : undefined}
            className="block overflow-hidden rounded-[1.25rem] border border-[var(--color-line)] bg-white shadow-[var(--shadow-soft)] transition hover:shadow-[var(--shadow-strong)]"
          >
            <img src={ad.imageUrl} alt={ad.title} loading="lazy" className="w-full object-cover" />
          </a>
          <figcaption className="mt-2 text-sm italic text-[var(--color-ink-muted)]">
            {ad.title}
            {ad.description ? (
              <span className="mt-1 block not-italic text-xs leading-5 text-[var(--color-ink-soft)]">
                {ad.description}
              </span>
            ) : null}
          </figcaption>
        </figure>
      ))}
    </aside>
  );
}
