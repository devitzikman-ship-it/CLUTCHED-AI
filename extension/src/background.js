const API_BASE = 'https://clutched.ai/api/auto'

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({
    speed: 'fast',
    autoAdvance: true,
    autoAnswer: true,
    running: false,
    stats: { answered: 0, advanced: 0 },
  })
})

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  if (msg.type === 'askAI') {
    handleAskAI(msg.question, msg.choices, msg.context)
      .then(answer => sendResponse({ answer }))
      .catch(err => sendResponse({ error: err.message }))
    return true
  }

  if (msg.type === 'getSettings') {
    chrome.storage.local.get(null).then(sendResponse)
    return true
  }

  if (msg.type === 'stat') {
    chrome.storage.local.get('stats').then(({ stats = {} }) => {
      stats[msg.key] = (stats[msg.key] || 0) + 1
      chrome.storage.local.set({ stats })
    })
  }

  if (msg.type === 'platform') {
    chrome.storage.local.set({ platform: msg.name })
  }

  if (msg.type === 'running') {
    chrome.storage.local.set({ running: msg.value })
  }
})

async function handleAskAI(question, choices = [], context = '') {
  const { authToken } = await chrome.storage.local.get('authToken')
  if (!authToken) throw new Error('Not signed in — open the extension popup to sign in')

  const res = await fetch(`${API_BASE}/solve`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${authToken}`,
    },
    body: JSON.stringify({ question, choices, context }),
  })

  if (res.status === 401) {
    await chrome.storage.local.remove(['authToken', 'user'])
    throw new Error('Session expired — please sign in again')
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}))
    throw new Error(err.error || `Error: ${res.status}`)
  }

  const data = await res.json()
  return data.answer
}

// Open side panel on icon click (if supported)
chrome.sidePanel?.setPanelBehavior?.({ openPanelOnActionClick: false })
