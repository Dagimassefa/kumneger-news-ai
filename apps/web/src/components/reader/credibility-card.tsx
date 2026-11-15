import type { ReaderFactCheckEvidence } from "@/lib/reader/reader-api";

type FactCheck = {
  verdict: "supported" | "refuted" | "mixed" | "insufficient";
  credibilityScore: number;
  evidence: ReaderFactCheckEvidence[];
};

type Origin = {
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

const verdictCopy: Record<FactCheck["verdict"], { label: string; className: string }> = {
  supported: { label: "Likely Supported", className: "text-[var(--color-success)]" },
  refuted: { label: "Likely False", className: "text-[var(--color-accent)]" },
  mixed: { label: "Mixed Evidence", className: "text-[var(--color-accent)]" },
  insufficient: { label: "Not Enough Evidence Yet", className: "text-[var(--color-ink-soft)]" }
};

const stanceCopy: Record<ReaderFactCheckEvidence["stance"], string> = {
  supports: "Supports",
  refutes: "Contradicts",
  neutral: "Related"
};

export function CredibilityCard({ factCheck, origin }: { factCheck: FactCheck | null; origin: Origin | null }) {
  if (!factCheck && !origin) {
    return null;
  }

  const verdict = factCheck ? verdictCopy[factCheck.verdict] : null;
  const languageCount = factCheck ? new Set(factCheck.evidence.map((item) => item.language)).size : 0;

  return (
    <section className="rounded-[1.75rem] border border-[var(--color-line)] bg-white/70 p-6 shadow-[var(--shadow-soft)]">
      <p className="text-xs uppercase tracking-[0.3em] text-[var(--color-accent)]">Credibility report</p>

      {factCheck ? (
        <div className="mt-3 space-y-3">
          <p className="text-2xl font-semibold text-[var(--color-ink)]">
            {factCheck.credibilityScore}%{" "}
            <span className={`text-base font-medium ${verdict?.className}`}>— {verdict?.label}</span>
          </p>
          <p className="text-sm leading-6 text-[var(--color-ink-muted)]">
            {factCheck.evidence.length > 0
              ? `Evidence found in ${factCheck.evidence.length} independent source${factCheck.evidence.length === 1 ? "" : "s"}${languageCount > 1 ? ` across ${languageCount} languages` : ""}. This reflects corroboration against our tracked sources, not an absolute verdict.`
              : "No corroborating evidence was found yet, so this story has not been independently verified."}
          </p>

          {factCheck.evidence.length > 0 ? (
            <ul className="space-y-2">
              {factCheck.evidence.map((item, index) => (
                <li key={`${item.url}-${index}`}>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="block rounded-2xl border border-[var(--color-line)] bg-white/60 px-4 py-3 text-sm transition hover:bg-white"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-medium text-[var(--color-ink)]">{item.sourceName}</span>
                      <span className="text-xs uppercase tracking-[0.14em] text-[var(--color-ink-soft)]">
                        {stanceCopy[item.stance]} · {item.language.toUpperCase()}
                      </span>
                    </div>
                    <p className="mt-1 text-xs leading-5 text-[var(--color-ink-muted)]">{item.snippet}</p>
                  </a>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      {formatOriginDate(origin?.publishedAt) ? (
        <p className={`text-sm text-[var(--color-ink-muted)] ${factCheck ? "mt-5" : "mt-3"}`}>
          Originally posted {formatOriginDate(origin?.publishedAt)}
        </p>
      ) : null}

      {origin?.sourceUrl ? (
        <a
          href={origin.sourceUrl}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-3 inline-flex rounded-full bg-[var(--color-accent)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--color-accent-strong)]"
        >
          Read the full story at {origin.sourceName} →
        </a>
      ) : null}
    </section>
  );
}
