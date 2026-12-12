const API_BASE = 'https://clutched.ai/api/auto'

export async function askAI(question, choices = [], context = '') {
  const token = await getAuthToken()
  if (!token) throw new Error('Not signed in')

  const res = await fetch(`${API_BASE}/solve`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ question, choices, context }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || `Error: ${res.status}`)
  }

  const data = await res.json()
  return data.answer
}

export async function humanize(text) {
  const token = await getAuthToken()
  if (!token) throw new Error('Not signed in')

  const res = await fetch(`${API_BASE}/humanize`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify({ text }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || `Error: ${res.status}`)
  }

  const data = await res.json()
  return data.text
}

async function getAuthToken() {
  const result = await chrome.storage.local.get('authToken')
  return result.authToken || null
}

export async function signIn(email, password) {
  const res = await fetch(`${API_BASE}/auth`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || 'Sign in failed')
  }

  const data = await res.json()
  await chrome.storage.local.set({
    authToken: data.token,
    user: data.user,
  })
  return data.user
}

export async function signOut() {
  await chrome.storage.local.remove(['authToken', 'user'])
}

export async function getUser() {
  const result = await chrome.storage.local.get('user')
  return result.user || null
}
