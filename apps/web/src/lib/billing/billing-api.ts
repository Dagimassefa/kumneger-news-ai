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
  readerName: string;
  status: string;
  digestOptIn: boolean;
  digestFrequency: "daily" | "weekly";
  startsAt: string | null;
  expiresAt: string | null;
  nextBillingAt: string | null;
  notes: string | null;
  plan: BillingPlan;
  createdAt: string;
  updatedAt: string;
};

function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

async function fetchBilling<T>(path: string, fallback: T) {
  try {
    const token = await getEditorialToken();
    const response = await fetch(`${getApiBaseUrl()}/api/billing${path}`, {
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

export async function getBillingTransaction(txRef: string) {
  return fetchBilling<{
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
  }>(`/transactions/${encodeURIComponent(txRef)}`, {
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
}

export async function getBillingSubscriptions() {
  return fetchBilling<BillingSubscription[]>("/subscriptions", []);
}
