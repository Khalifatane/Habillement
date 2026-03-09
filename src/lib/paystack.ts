const PAYSTACK_BASE_URL = 'https://api.paystack.co';

type InitializePaystackInput = {
  email: string;
  amount: number;
  currency: string;
  reference: string;
  callbackUrl: string;
  metadata?: Record<string, unknown>;
};

type InitializePaystackResponse = {
  authorization_url: string;
  access_code: string;
  reference: string;
};

type VerifyPaystackResponse = {
  status: boolean;
  message: string;
  data?: {
    status: string;
    reference: string;
    amount: number;
    currency: string;
  };
};

function getPaystackSecret() {
  const secret = process.env.PAYSTACK_SECRET_KEY;
  if (!secret) {
    throw new Error('Missing PAYSTACK_SECRET_KEY');
  }
  return secret;
}

export async function initializePaystack(
  input: InitializePaystackInput,
): Promise<InitializePaystackResponse> {
  const res = await fetch(`${PAYSTACK_BASE_URL}/transaction/initialize`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${getPaystackSecret()}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: input.email,
      amount: input.amount,
      currency: input.currency,
      reference: input.reference,
      callback_url: input.callbackUrl,
      metadata: input.metadata,
    }),
  });

  if (!res.ok) {
    const body = await res.text();
    throw new Error(
      `Paystack init failed (${res.status} ${res.statusText}): ${body || 'No body'}`,
    );
  }

  const data = (await res.json()) as {
    status: boolean;
    data: InitializePaystackResponse;
  };

  if (!data.status || !data.data?.authorization_url) {
    throw new Error('Paystack init failed: missing authorization url');
  }

  return data.data;
}

export async function verifyPaystack(
  reference: string,
): Promise<VerifyPaystackResponse> {
  const res = await fetch(
    `${PAYSTACK_BASE_URL}/transaction/verify/${reference}`,
    {
      headers: {
        Authorization: `Bearer ${getPaystackSecret()}`,
      },
    },
  );

  if (!res.ok) {
    const body = await res.text();
    throw new Error(
      `Paystack verify failed (${res.status} ${res.statusText}): ${body || 'No body'}`,
    );
  }

  return (await res.json()) as VerifyPaystackResponse;
}
