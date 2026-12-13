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
  draft: "border-gray-300 bg-gray-100 text-gray-700",
  in_review: "border-amber-300 bg-amber-50 text-amber-800",
  scheduled: "border-blue-300 bg-blue-50 text-blue-800",
  published: "border-green-300 bg-green-50 text-green-800",
  unpublished: "border-gray-300 bg-gray-100 text-gray-700",
  metered: "border-gray-300 bg-gray-100 text-gray-700",
  free: "border-green-300 bg-green-50 text-green-800",
  subscriber_only: "border-amber-300 bg-amber-50 text-amber-800",
  pending: "border-amber-300 bg-amber-50 text-amber-800",
  active: "border-green-300 bg-green-50 text-green-800",
  past_due: "border-red-300 bg-red-50 text-red-800",
  canceled: "border-gray-300 bg-gray-100 text-gray-700",
  expired: "border-gray-300 bg-gray-100 text-gray-700"
};

export function StatusBadge({ tone, children }: StatusBadgeProps) {
  return (
    <span className={`inline-flex rounded-full border px-3 py-1 text-xs font-medium capitalize ${toneMap[tone]}`}>
      {children}
    </span>
  );
}
