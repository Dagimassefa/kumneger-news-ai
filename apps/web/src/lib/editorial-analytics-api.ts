import { getEditorialToken } from "./editorial-session";

function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

export async function getEditorialAnalyticsDashboard() {
  const token = await getEditorialToken();

  if (!token) {
    return { data: null, isFallback: true };
  }

  try {
    const response = await fetch(`${getApiBaseUrl()}/api/analytics/dashboard`, {
      headers: {
        Authorization: `Bearer ${token}`
      },
      cache: "no-store"
    });

    if (!response.ok) {
      return { data: null, isFallback: true };
    }

    return {
      data: (await response.json()) as {
        kpis: {
          distinctReaders: number;
          activeSubscriptions: number;
          successfulPayments: number;
          conversionRate: number;
          churnRate: number;
          recommendationCtr: number;
        };
        topContent: Array<{
          id: string;
          slug: string;
          headline: string;
          authorName: string;
          category: string;
          access: string;
          reads: number;
        }>;
        recommendation: {
          impressions: number;
          clicks: number;
          ctr: number;
        };
        revenue: {
          successfulPayments: number;
          grossEarningsEtb: string;
        };
        uptime: {
          appHealth: string;
          apiReachable: boolean;
          paymentVerificationsThisMonth: number;
          note: string;
        };
      },
      isFallback: false
    };
  } catch {
    return { data: null, isFallback: true };
  }
}
