import { useId } from "react";
import { ImageUploader } from "@/components/editorial/image-uploader";
import { isoToNewsroomLocal, type CmsAd } from "@/lib/ads-api";

const inputClass =
  "mt-2 w-full rounded-[1rem] border border-white/10 bg-black/20 px-4 py-3 text-sm text-[var(--color-paper)] outline-none transition focus:border-[var(--color-gold)]/40";

function Label({ children, htmlFor }: { children: React.ReactNode; htmlFor: string }) {
  return <label htmlFor={htmlFor} className="text-sm font-medium text-[var(--color-paper)]">{children}</label>;
}

/** Shared fields for the create and edit forms. */
export function AdFields({ ad }: { ad?: CmsAd }) {
  const id = useId();
  return (
    <div className="grid gap-5 md:grid-cols-2">
      <div>
        <Label htmlFor={`${id}-title`}>Advertiser name (shown under the image)</Label>
        <input id={`${id}-title`} name="title" required maxLength={120} defaultValue={ad?.title} placeholder="Capital Hotel" className={inputClass} />
      </div>
      <div>
        <Label htmlFor={`${id}-targetUrl`}>Link when clicked</Label>
        <input
          id={`${id}-targetUrl`} name="targetUrl"
          type="url"
          required
          maxLength={500}
          defaultValue={ad?.targetUrl}
          placeholder="https://www.capitalhotelandspa.com"
          className={inputClass}
        />
      </div>
      <div className="md:col-span-2">
        <Label htmlFor={`${id}-description`}>Short text (optional)</Label>
        <input
          id={`${id}-description`} name="description"
          maxLength={280}
          defaultValue={ad?.description ?? ""}
          placeholder="Book your holiday stay — 20% off this December"
          className={inputClass}
        />
      </div>
      <div className="md:col-span-2">
        <ImageUploader name="imageUrl" label="Ad image" defaultValue={ad?.imageUrl} />
      </div>
      <div>
        <Label htmlFor={`${id}-startsAt`}>Show from (optional, Addis Ababa time)</Label>
        <input id={`${id}-startsAt`} name="startsAt" type="datetime-local" defaultValue={isoToNewsroomLocal(ad?.startsAt ?? null)} className={inputClass} />
      </div>
      <div>
        <Label htmlFor={`${id}-endsAt`}>Show until (optional, Addis Ababa time)</Label>
        <input id={`${id}-endsAt`} name="endsAt" type="datetime-local" defaultValue={isoToNewsroomLocal(ad?.endsAt ?? null)} className={inputClass} />
      </div>
      <div>
        <Label htmlFor={`${id}-sortOrder`}>Position (lower shows first)</Label>
        <input id={`${id}-sortOrder`} name="sortOrder" type="number" min={0} max={9999} defaultValue={ad?.sortOrder ?? 0} className={inputClass} />
      </div>
      <label className="flex items-center gap-3 self-end pb-3 text-sm text-[var(--color-paper)]">
        <input name="isActive" type="checkbox" defaultChecked={ad?.isActive ?? true} className="h-4 w-4" />
        Live on the site
      </label>
    </div>
  );
}
