import { EditorialShell } from "@/components/editorial/editorial-shell";
import { getCmsAds, type CmsAd } from "@/lib/ads-api";
import { requireEditorialSession } from "@/lib/editorial-session";
import { AdFields } from "./ad-fields";
import { createAd, deleteAd, setAdActive, updateAd } from "./actions";

const savedMessages: Record<string, string> = {
  created: "Advertisement created.",
  updated: "Advertisement updated.",
  paused: "Advertisement paused — it is no longer shown to readers.",
  resumed: "Advertisement is live again.",
  deleted: "Advertisement deleted."
};

const errorMessages: Record<string, string> = {
  missing: "Advertiser name, image, and link are all required.",
  invalid: "That advertisement could not be saved. Check that the links start with https:// and the end date is after the start date.",
  forbidden: "Only managing editors and admins can manage advertisements.",
  offline: "The API is offline right now. Try again in a minute."
};

function adStatus(ad: CmsAd) {
  const now = Date.now();
  if (!ad.isActive) return { label: "Paused", className: "bg-white/10 text-[var(--color-mist)]" };
  if (ad.startsAt && new Date(ad.startsAt).getTime() > now)
    return { label: "Scheduled", className: "bg-amber-300/15 text-amber-200" };
  if (ad.endsAt && new Date(ad.endsAt).getTime() <= now)
    return { label: "Ended", className: "bg-white/10 text-[var(--color-mist)]" };
  return { label: "Live", className: "bg-emerald-300/15 text-emerald-200" };
}

function formatDate(value: string | null) {
  return value
    ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Addis_Ababa" }).format(
        new Date(value)
      )
    : null;
}

const buttonClass =
  "rounded-full border border-white/12 px-4 py-2 text-xs text-[var(--color-mist)] transition hover:border-white/25 hover:text-[var(--color-paper)]";

export default async function EditorialAdsPage({
  searchParams
}: {
  searchParams?: Promise<{ saved?: string; error?: string }>;
}) {
  const session = await requireEditorialSession();
  if (session.role !== "admin" && session.role !== "managing_editor") {
    return <EditorialShell eyebrow="Advertising" title="Access unavailable" currentPath="/editorial/ads" user={session}><p role="alert" className="border border-gray-200 bg-white p-5 text-sm text-gray-700">Your editorial role does not have access to this page.</p></EditorialShell>;
  }
  const params = searchParams ? await searchParams : undefined;
  const { data: ads, isFallback } = await getCmsAds();
  const message = params?.error ? errorMessages[params.error] : params?.saved ? savedMessages[params.saved] : null;

  return (
    <EditorialShell
      eyebrow="Advertising"
      title="Sidebar advertisements."
      summary="Ads appear in the right-hand column of every story. Each has an image, the advertiser's name underneath, and opens the advertiser's link in a new tab when clicked."
      currentPath="/editorial/ads"
      user={session}
    >
      {message ? (
        <div
          className={`mb-6 rounded-[1.5rem] px-5 py-4 text-sm text-[var(--color-paper)] ${
            params?.error ? "border border-amber-400/25 bg-amber-300/10" : "border border-emerald-400/25 bg-emerald-300/10"
          }`}
        >
          {message}
        </div>
      ) : null}

      <section className="rounded-[1.75rem] border border-white/10 bg-white/[0.03] p-6">
        <h2 className="text-lg font-semibold text-[var(--color-paper)]">New advertisement</h2>
        <form action={createAd} className="mt-5 space-y-5">
          <AdFields />
          <button
            type="submit"
            className="rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)]"
          >
            Create advertisement
          </button>
        </form>
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-[var(--color-paper)]">All advertisements ({ads.length})</h2>
        {isFallback ? (
          <p className="mt-3 text-sm text-[var(--color-mist)]">
            Advertisements could not be loaded. You may not have permission, or the API is offline.
          </p>
        ) : ads.length === 0 ? (
          <p className="mt-3 text-sm text-[var(--color-mist)]">No advertisements yet.</p>
        ) : (
          <ul className="mt-4 space-y-4">
            {ads.map((ad) => {
              const status = adStatus(ad);
              return (
                <li key={ad.id} className="rounded-[1.5rem] border border-white/10 bg-white/[0.03] p-5">
                  <div className="flex flex-wrap items-start gap-5">
                    <img src={ad.imageUrl} alt={ad.title} className="h-28 w-28 rounded-[1rem] object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="font-medium text-[var(--color-paper)]">{ad.title}</p>
                        <span className={`rounded-full px-3 py-1 text-xs ${status.className}`}>{status.label}</span>
                      </div>
                      <a href={ad.targetUrl} target="_blank" rel="noreferrer noopener" className="mt-1 block truncate text-xs text-[var(--color-gold-soft)]">
                        {ad.targetUrl}
                      </a>
                      {ad.description ? <p className="mt-2 text-sm text-[var(--color-mist)]">{ad.description}</p> : null}
                      <p className="mt-2 text-xs text-[var(--color-mist)]">
                        {ad.clicks} click{ad.clicks === 1 ? "" : "s"} · position {ad.sortOrder}
                        {formatDate(ad.startsAt) ? ` · from ${formatDate(ad.startsAt)}` : ""}
                        {formatDate(ad.endsAt) ? ` · until ${formatDate(ad.endsAt)}` : ""}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <form action={setAdActive}>
                        <input type="hidden" name="id" value={ad.id} />
                        <input type="hidden" name="isActive" value={ad.isActive ? "false" : "true"} />
                        <button type="submit" className={buttonClass}>
                          {ad.isActive ? "Pause" : "Resume"}
                        </button>
                      </form>
                      <details className="text-sm">
                        <summary className={`${buttonClass} cursor-pointer text-red-800`}>Delete</summary>
                        <form action={deleteAd} className="mt-2 rounded-md border border-red-200 bg-red-50 p-3">
                          <input type="hidden" name="id" value={ad.id} />
                          <p className="mb-2 text-red-900">Delete this advertisement?</p>
                          <button type="submit" className="min-h-11 rounded-md bg-red-800 px-3 font-semibold text-white">Confirm deletion</button>
                        </form>
                      </details>
                    </div>
                  </div>
                  <details className="mt-4">
                    <summary className="cursor-pointer text-sm text-[var(--color-gold-soft)]">Edit</summary>
                    <form action={updateAd} className="mt-4 space-y-5">
                      <input type="hidden" name="id" value={ad.id} />
                      <AdFields ad={ad} />
                      <button
                        type="submit"
                        className="rounded-full bg-[var(--color-gold)] px-5 py-3 text-sm font-medium text-[var(--color-ink)] transition hover:bg-[var(--color-gold-soft)]"
                      >
                        Save changes
                      </button>
                    </form>
                  </details>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </EditorialShell>
  );
}
