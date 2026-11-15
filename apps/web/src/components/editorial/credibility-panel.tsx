type FactCheckEvidenceItem = {
  sourceName: string;
  url: string;
  language: string;
  snippet: string;
  stance: "supports" | "refutes" | "neutral";
  trustTier: number;
};

type FactCheckPanelData = {
  verdict: "supported" | "refuted" | "mixed" | "insufficient";
  credibilityScore: number;
  evidence: FactCheckEvidenceItem[];
};

type OriginPanelData = {
  sourceName: string;
  sourceUrl: string | null;
  language: string;
  publishedAt?: string | null;
};

function formatOriginDate(value?: string | null) {
  if (!value) {
    return null;
  }

  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

const verdictCopy: Record<FactCheckPanelData["verdict"], { label: string; tone: string }> = {
  supported: { label: "Likely Supported", tone: "border-emerald-400/30 bg-emerald-300/10 text-emerald-200" },
  refuted: { label: "Likely False", tone: "border-red-400/30 bg-red-300/10 text-red-200" },
  mixed: { label: "Mixed Evidence", tone: "border-amber-400/30 bg-amber-300/10 text-amber-200" },
  insufficient: { label: "Not Enough Evidence Yet", tone: "border-white/15 bg-white/8 text-[var(--color-mist,#c9c0b3)]" }
};

const stanceCopy: Record<FactCheckEvidenceItem["stance"], string> = {
  supports: "Supports",
  refutes: "Contradicts",
  neutral: "Related"
};

export function CredibilityPanel({
  factCheck,
  origin
}: {
  factCheck: FactCheckPanelData | null;
  origin: OriginPanelData | null;
}) {
  if (!factCheck && !origin) {
    return null;
  }

  const verdict = factCheck ? verdictCopy[factCheck.verdict] : null;
  const languageCount = factCheck
    ? new Set(factCheck.evidence.map((item) => item.language)).size
    : 0;

  return (
    <section className="rounded-[1.75rem] border border-white/10 bg-black/20 p-6">
      <p className="text-sm uppercase tracking-[0.28em] text-[var(--color-gold,#e4b64d)]">
        Credibility report
      </p>

      {factCheck ? (
        <div className="mt-4 space-y-4">
          <div className={`inline-flex items-center gap-3 rounded-full border px-4 py-2 text-sm font-medium ${verdict?.tone}`}>
            <span>{factCheck.credibilityScore}%</span>
            <span>—</span>
            <span>{verdict?.label}</span>
          </div>

          <p className="text-sm leading-6 text-[var(--color-mist,#c9c0b3)]">
            {factCheck.evidence.length > 0
              ? `Evidence found in ${factCheck.evidence.length} independent source${factCheck.evidence.length === 1 ? "" : "s"}${languageCount > 1 ? ` across ${languageCount} languages` : ""}. This score reflects corroboration against our tracked source corpus, not an absolute truth verdict — always weigh it alongside the evidence below.`
              : "No corroborating evidence was found in our tracked source corpus yet, so this has not been independently verified."}
          </p>

          {factCheck.evidence.length > 0 ? (
            <div className="space-y-2">
              {factCheck.evidence.map((item, index) => (
                <a
                  key={`${item.url}-${index}`}
                  href={item.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="block rounded-[1rem] border border-white/8 bg-black/16 px-4 py-3 text-sm transition hover:border-white/20"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-medium text-[var(--color-paper,#f4ebdf)]">{item.sourceName}</span>
                    <span className="text-xs uppercase tracking-[0.14em] text-[var(--color-gold-soft,#d8c07a)]">
                      {stanceCopy[item.stance]} · {item.language.toUpperCase()} · Tier {item.trustTier}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-5 text-[var(--color-mist,#c9c0b3)]">{item.snippet}</p>
                </a>
              ))}
            </div>
          ) : null}
        </div>
      ) : null}

      {origin ? (
        <div className={factCheck ? "mt-5 border-t border-white/10 pt-4" : "mt-4"}>
          <p className="text-xs uppercase tracking-[0.2em] text-[var(--color-mist,#c9c0b3)]">Original source</p>
          {formatOriginDate(origin.publishedAt) ? (
            <p className="mt-1 text-sm text-[var(--color-paper,#f4ebdf)]">
              Originally posted {formatOriginDate(origin.publishedAt)}
            </p>
          ) : null}
          {origin.sourceUrl ? (
            <a
              href={origin.sourceUrl}
              target="_blank"
              rel="noreferrer noopener"
              className="mt-2 inline-flex rounded-full border border-[var(--color-gold,#e4b64d)]/30 px-4 py-2 text-sm font-medium text-[var(--color-gold-soft,#d8c07a)] transition hover:bg-[var(--color-gold,#e4b64d)]/10"
            >
              Read the full story at {origin.sourceName} →
            </a>
          ) : (
            <p className="mt-2 text-sm text-[var(--color-paper,#f4ebdf)]">{origin.sourceName}</p>
          )}
        </div>
      ) : null}
    </section>
  );
}
