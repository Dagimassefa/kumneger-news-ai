type StatusBadgeProps = {
  tone:
    | "draft"
    | "in_review"
    | "scheduled"
    | "published"
    | "unpublished"
    | "metered"
    | "free"
    | "subscriber_only"
    | "pending"
    | "active"
    | "past_due"
    | "canceled"
    | "expired";
  children: React.ReactNode;
};

const toneMap: Record<StatusBadgeProps["tone"], string> = {
  draft: "border-white/10 bg-white/8 text-[var(--color-mist)]",
  in_review: "border-[rgba(228,182,77,0.3)] bg-[rgba(228,182,77,0.18)] text-[var(--color-gold-soft)]",
  scheduled: "border-[rgba(79,123,164,0.35)] bg-[rgba(79,123,164,0.18)] text-[var(--color-sky)]",
  published: "border-[rgba(74,140,108,0.35)] bg-[rgba(74,140,108,0.18)] text-[var(--color-mint)]",
  unpublished: "border-[rgba(201,192,179,0.2)] bg-[rgba(201,192,179,0.08)] text-[var(--color-mist)]",
  metered: "border-[rgba(179,92,58,0.35)] bg-[rgba(179,92,58,0.18)] text-[var(--color-rust-soft)]",
  free: "border-[rgba(74,140,108,0.35)] bg-[rgba(74,140,108,0.18)] text-[var(--color-mint)]",
  subscriber_only:
    "border-[rgba(228,182,77,0.35)] bg-[rgba(228,182,77,0.18)] text-[var(--color-gold-soft)]",
  pending: "border-[rgba(228,182,77,0.3)] bg-[rgba(228,182,77,0.18)] text-[var(--color-gold-soft)]",
  active: "border-[rgba(74,140,108,0.35)] bg-[rgba(74,140,108,0.18)] text-[var(--color-mint)]",
  past_due: "border-[rgba(179,92,58,0.35)] bg-[rgba(179,92,58,0.18)] text-[var(--color-rust-soft)]",
  canceled: "border-[rgba(201,192,179,0.2)] bg-[rgba(201,192,179,0.08)] text-[var(--color-mist)]",
  expired: "border-[rgba(201,192,179,0.2)] bg-[rgba(201,192,179,0.08)] text-[var(--color-mist)]"
};

export function StatusBadge({ tone, children }: StatusBadgeProps) {
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium capitalize ${toneMap[tone]}`}>
      {children}
    </span>
  );
}
