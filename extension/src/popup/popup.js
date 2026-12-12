const $ = (s) => document.querySelector(s)
const $$ = (s) => document.querySelectorAll(s)

let isRunning = false

async function init() {
  const settings = await chrome.storage.local.get(null)

  // Auth state
  if (settings.user) {
    showSignedIn(settings.user)
  } else {
    showSignedOut()
  }

  // Platform badge
  if (settings.platform) {
    $('#platformBadge').textContent = settings.platform
    $('#platformBadge').classList.add('detected')
  }

  // Stats
  const stats = settings.stats || { answered: 0, advanced: 0 }
  $('#statAnswered').textContent = stats.answered || 0
  $('#statAdvanced').textContent = stats.advanced || 0
  $('#statSaved').textContent = ((stats.answered || 0) * 0.02).toFixed(1)

  // Speed
  const speed = settings.speed || 'fast'
  $$('.pill').forEach(p => {
    p.classList.toggle('active', p.dataset.speed === speed)
  })

  // Toggles
  $('#autoAdvance').checked = settings.autoAdvance !== false
  $('#autoAnswer').checked = settings.autoAnswer !== false

  // Running state
  isRunning = settings.running || false
  updateToggleUI()
}

function showSignedIn(user) {
  $('#authSignedOut').style.display = 'none'
  $('#authSignedIn').style.display = 'block'
  $('#userEmail').textContent = user.email || '—'
  $('#userAvatar').textContent = (user.email || 'C')[0].toUpperCase()
  $('#userPlan').textContent = user.plan || 'Active'
}

function showSignedOut() {
  $('#authSignedOut').style.display = 'block'
  $('#authSignedIn').style.display = 'none'
}

function updateToggleUI() {
  const toggle = $('#mainToggle')
  toggle.classList.toggle('active', isRunning)
  $('#toggleTitle').textContent = isRunning ? 'Running' : 'Start Auto'
  $('#toggleSub').textContent = isRunning ? 'Click to pause' : 'Click to begin'
}

// Main toggle
$('#mainToggle').addEventListener('click', async () => {
  isRunning = !isRunning
  await chrome.storage.local.set({ running: isRunning })
  updateToggleUI()

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (tab) chrome.tabs.sendMessage(tab.id, { type: 'toggle' })
})

// Speed pills
$$('.pill').forEach(pill => {
  pill.addEventListener('click', async () => {
    $$('.pill').forEach(p => p.classList.remove('active'))
    pill.classList.add('active')
    await chrome.storage.local.set({ speed: pill.dataset.speed })
  })
})

// Auto toggles
$('#autoAdvance').addEventListener('change', (e) => {
  chrome.storage.local.set({ autoAdvance: e.target.checked })
})
$('#autoAnswer').addEventListener('change', (e) => {
  chrome.storage.local.set({ autoAnswer: e.target.checked })
})

// Solve & Skip
$('#btnSolve').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (tab) chrome.tabs.sendMessage(tab.id, { type: 'solve' })
})
$('#btnSkip').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (tab) chrome.tabs.sendMessage(tab.id, { type: 'skip' })
})

// Sign In
$('#btnSignIn').addEventListener('click', async () => {
  const email = $('#authEmail').value.trim()
  const pass = $('#authPass').value
  if (!email || !pass) return

  const btn = $('#btnSignIn')
  btn.textContent = 'Signing in...'
  btn.disabled = true
  $('#authError').textContent = ''

  try {
    const res = await fetch('https://clutched.ai/api/auto/auth', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password: pass }),
    })

    const data = await res.json()

    if (!res.ok) throw new Error(data.error || 'Sign in failed')

    await chrome.storage.local.set({
      authToken: data.token,
      user: data.user,
    })
    showSignedIn(data.user)
  } catch (err) {
    $('#authError').textContent = err.message
  } finally {
    btn.textContent = 'Sign In'
    btn.disabled = false
  }
})

// Sign Out
$('#btnSignOut').addEventListener('click', async () => {
  await chrome.storage.local.remove(['authToken', 'user'])
  showSignedOut()
})

// Live stat updates
chrome.storage.onChanged.addListener((changes) => {
  if (changes.stats) {
    const stats = changes.stats.newValue
    $('#statAnswered').textContent = stats.answered || 0
    $('#statAdvanced').textContent = stats.advanced || 0
    $('#statSaved').textContent = ((stats.answered || 0) * 0.02).toFixed(1)
  }
  if (changes.platform) {
    $('#platformBadge').textContent = changes.platform.newValue
    $('#platformBadge').classList.add('detected')
  }
})

init()
