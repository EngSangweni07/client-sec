type CheckoutPayload = {
  notes: string
}

type CheckoutResponse = {
  message: string
}

const API_BASE = 'http://localhost:4000'

async function fetchCSRFToken(): Promise<string> {
  const response = await fetch(`${API_BASE}/api/csrf-token`, {
    credentials: 'include',
  })

  if (!response.ok) {
    throw new Error('Unable to fetch CSRF token')
  }

  const data = (await response.json()) as { csrfToken: string }
  return data.csrfToken
}

export async function postSecureCheckout(
  payload: CheckoutPayload,
): Promise<CheckoutResponse> {
  const csrfToken = await fetchCSRFToken()

  const response = await fetch(`${API_BASE}/api/checkout`, {
    method: 'POST',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      'CSRF-Token': csrfToken,
    },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    throw new Error('Secure request failed')
  }

  return (await response.json()) as CheckoutResponse
}
