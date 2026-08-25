import { getEditorialToken } from "../editorial-session";

export type BillingPlan = {
  id: string;
  code: string;
  name: string;
  interval: "monthly" | "annual";
  price: string;
  currency: string;
  features: string[] | null;
  isActive: boolean;
};

export type BillingSubscription = {
  id: string;
  readerEmail: string;
  readerFirstName: string;
  readerLastName: string | null;
  readerPhone: string | null;
  status: string;
  txRef: string;
  chapaReference: string | null;
  digestOptIn: boolean;
  digestFrequency: "daily" | "weekly";
  startsAt: string | null;
  expiresAt: string | null;
  lastPaymentAt: string | null;
  nextBillingAt: string | null;
  canceledAt: string | null;
  notes: string | null;
  referredByCode: string | null;
  plan: BillingPlan;
  createdAt: string;
  updatedAt: string;
};

export type BillingTransaction = {
  id: string;
  txRef: string;
  chapaReference: string | null;
  amount: string;
  currency: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

export function getReaderDisplayName(subscription: Pick<BillingSubscription, "readerFirstName" | "readerLastName">) {
  return [subscription.readerFirstName, subscription.readerLastName].filter(Boolean).join(" ");
}

function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

async function fetchBilling<T>(path: string, fallback: T, method: "GET" | "POST" = "GET") {
  try {
    const token = await getEditorialToken();
    const response = await fetch(`${getApiBaseUrl()}/api/billing${path}`, {
      method,
      headers: token
        ? {
            Authorization: `Bearer ${token}`
          }
        : undefined,
      cache: "no-store"
    });

    if (!response.ok) {
      return { data: fallback, isFallback: true };
    }

    return {
      data: (await response.json()) as T,
      isFallback: false
    };
  } catch {
    return { data: fallback, isFallback: true };
  }
}

export async function getBillingPlans() {
  return fetchBilling<BillingPlan[]>("/plans", []);
}

export type BillingTransactionSummary = {
  txRef: string;
  paymentStatus: string;
  chapaReference: string | null;
  subscription: {
    id: string;
    status: string;
    readerEmail: string;
    startsAt: string | null;
    expiresAt: string | null;
    nextBillingAt: string | null;
    plan: BillingPlan;
  };
};

const fallbackTransactionSummary = (txRef: string): BillingTransactionSummary => ({
  txRef,
  paymentStatus: "pending",
  chapaReference: null,
  subscription: {
    id: "fallback",
    status: "pending",
    readerEmail: "",
    startsAt: null,
    expiresAt: null,
    nextBillingAt: null,
    plan: {
      id: "fallback",
      code: "digital-monthly",
      name: "Digital Monthly",
      interval: "monthly",
      price: "299.00",
      currency: "ETB",
      features: [],
      isActive: true
    }
  }
});

export async function getBillingTransaction(txRef: string) {
  return fetchBilling<BillingTransactionSummary>(
    `/transactions/${encodeURIComponent(txRef)}`,
    fallbackTransactionSummary(txRef)
  );
}

export async function verifyBillingTransaction(txRef: string) {
  return fetchBilling<BillingTransactionSummary>(
    `/transactions/${encodeURIComponent(txRef)}/verify`,
    fallbackTransactionSummary(txRef),
    "POST"
  );
}

export async function getBillingSubscriptions() {
  return fetchBilling<BillingSubscription[]>("/subscriptions", []);
}

export async function getBillingSubscriptionDetail(subscriptionId: string) {
  return fetchBilling<{
    subscription: BillingSubscription;
    transactions: BillingTransaction[];
  } | null>(`/subscriptions/${encodeURIComponent(subscriptionId)}`, null);
}
