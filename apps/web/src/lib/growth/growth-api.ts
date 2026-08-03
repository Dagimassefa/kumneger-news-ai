function getApiBaseUrl() {
  return process.env.API_URL ?? process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
}

export async function getMembershipHub(txRef: string) {
  try {
    const response = await fetch(
      `${getApiBaseUrl()}/api/growth/subscriptions/${encodeURIComponent(txRef)}`,
      {
        cache: "no-store"
      }
    );

    if (!response.ok) {
      return { data: null, isFallback: true };
    }

    return {
      data: (await response.json()) as {
        subscription: {
          txRef: string;
          status: string;
          readerEmail: string;
          readerName: string;
          startsAt: string | null;
          expiresAt: string | null;
          digestOptIn: boolean;
          digestFrequency: "daily" | "weekly";
        };
        referral: {
          code: string;
          clicks: number;
          conversions: number;
          creditBalanceEtb: string;
        } | null;
      },
      isFallback: false
    };
  } catch {
    return { data: null, isFallback: true };
  }
}
