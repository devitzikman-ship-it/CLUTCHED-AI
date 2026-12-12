import { telnyx } from '@/lib/server/env'

const API = 'https://api.telnyx.com/v2'

function headers() {
  return {
    Authorization: `Bearer ${telnyx().apiKey}`,
    'Content-Type': 'application/json',
  }
}

export async function sendVerification(phoneNumber: string) {
  const res = await fetch(`${API}/verifications`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({
      phone_number: phoneNumber,
      verify_profile_id: telnyx().verifyProfileId,
      type: 'sms',
    }),
  })
  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Telnyx send failed (${res.status}): ${body}`)
  }
  return res.json()
}

export async function checkVerification(phoneNumber: string, code: string) {
  const res = await fetch(`${API}/verifications/by_phone_number/${encodeURIComponent(phoneNumber)}/actions/verify`, {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ code }),
  })
  if (!res.ok) {
    const body = await res.text()
    return { verified: false, error: `Telnyx verify failed (${res.status}): ${body}` }
  }
  const data = await res.json()
  return { verified: data.data?.response_code === 'accepted', data }
}
