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

// Vault
function showVault() {
  const section = $('#vaultSection')
  if (section) section.style.display = 'block'
}

$('#btnAddCred')?.addEventListener('click', () => {
  $('#vaultForm').style.display = 'flex'
  $('#btnAddCred').style.display = 'none'
})

$('#btnCancelCred')?.addEventListener('click', () => {
  $('#vaultForm').style.display = 'none'
  $('#btnAddCred').style.display = 'flex'
})

$('#vaultSmartness')?.addEventListener('input', (e) => {
  $('#smartnessVal').textContent = e.target.value
})

$('#btnSaveCred')?.addEventListener('click', async () => {
  const platform = $('#vaultPlatform').value
  const username = $('#vaultUsername').value.trim()
  const password = $('#vaultPassword').value
  const twofa = $('#vault2FA').value.trim()
  const smartness = $('#vaultSmartness').value

  if (!platform || !username || !password) return

  const btn = $('#btnSaveCred')
  btn.textContent = 'Saving...'
  btn.disabled = true

  try {
    const { authToken } = await chrome.storage.local.get('authToken')
    const res = await fetch('https://clutched.ai/api/auto/vault', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
      body: JSON.stringify({
        platform,
        username,
        password,
        twofa_secret: twofa || undefined,
        smartness_level: smartness,
      }),
    })

    if (!res.ok) throw new Error('Failed to save')

    const data = await res.json()
    addVaultCard(data.credential)

    $('#vaultForm').style.display = 'none'
    $('#btnAddCred').style.display = 'flex'
    $('#vaultPlatform').value = ''
    $('#vaultUsername').value = ''
    $('#vaultPassword').value = ''
    $('#vault2FA').value = ''
  } catch (err) {
    console.error('Vault save error:', err)
  } finally {
    btn.textContent = 'Save'
    btn.disabled = false
  }
})

function addVaultCard(cred) {
  const cards = $('#vaultCards')
  const card = document.createElement('div')
  card.className = 'vault-card'
  card.innerHTML = `
    <div class="vault-card-icon">${(cred.platform || 'O')[0]}</div>
    <div class="vault-card-info">
      <div class="vault-card-platform">${cred.platform}</div>
      <div class="vault-card-user">${cred.username}</div>
    </div>
    <button class="icon-btn vault-delete" data-id="${cred.id}" title="Remove">
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
    </button>
  `
  card.querySelector('.vault-delete').addEventListener('click', async () => {
    const { authToken } = await chrome.storage.local.get('authToken')
    await fetch('https://clutched.ai/api/auto/vault', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${authToken}`,
      },
      body: JSON.stringify({ id: cred.id }),
    })
    card.remove()
  })
  cards.appendChild(card)
}

async function loadVault() {
  try {
    const { authToken } = await chrome.storage.local.get('authToken')
    if (!authToken) return
    const res = await fetch('https://clutched.ai/api/auto/vault', {
      headers: { 'Authorization': `Bearer ${authToken}` },
    })
    if (!res.ok) return
    const data = await res.json()
    data.credentials?.forEach(addVaultCard)
  } catch {}
}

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
