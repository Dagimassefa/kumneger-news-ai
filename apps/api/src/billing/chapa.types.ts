export type ChapaInitializeResponse = {
  status: string;
  message: string;
  data?: {
    checkout_url?: string;
    tx_ref?: string;
    [key: string]: unknown;
  };
};

export type ChapaVerifyResponse = {
  status: string;
  message: string;
  data?: {
    status?: string;
    tx_ref?: string;
    reference?: string;
    amount?: string;
    currency?: string;
    email?: string | null;
    first_name?: string | null;
    last_name?: string | null;
    payment_method?: string | null;
    [key: string]: unknown;
  };
};
