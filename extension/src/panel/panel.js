const $ = (s) => document.querySelector(s)
let isRunning = false
let feedCount = 0

async function init() {
  const settings = await chrome.storage.local.get(null)
  const stats = settings.stats || { answered: 0, advanced: 0 }

  $('#panelAnswered').textContent = stats.answered || 0
  $('#panelAdvanced').textContent = stats.advanced || 0
  $('#panelSaved').textContent = ((stats.answered || 0) * 0.02).toFixed(1) + 'h'

  if (settings.platform) {
    $('#platformName').textContent = settings.platform
  }

  isRunning = settings.running || false
  updateStatus()
}

function updateStatus() {
  const dot = $('#statusDot')
  const text = $('#statusText')
  const btn = $('#powerBtn')

  dot.className = 'pulse-dot ' + (isRunning ? 'active' : 'idle')
  text.textContent = isRunning ? 'Auto-solving' : 'Ready'
  btn.classList.toggle('active', isRunning)
}

function addFeedItem(title, type = 'answer') {
  const feed = $('#feed')
  const empty = feed.querySelector('.feed-empty')
  if (empty) empty.remove()

  feedCount++
  $('#feedCount').textContent = `${feedCount} actions`

  const icons = {
    answer: '&#10003;',
    advance: '&#8594;',
    skip: '&#9654;',
    error: '&#10007;',
  }

  const item = document.createElement('div')
  item.className = 'feed-item'
  item.innerHTML = `
    <div class="feed-icon ${type}">${icons[type] || '?'}</div>
    <div class="feed-content">
      <div class="feed-title">${title}</div>
      <div class="feed-time">${new Date().toLocaleTimeString()}</div>
    </div>
  `
  feed.insertBefore(item, feed.firstChild)

  while (feed.children.length > 50) {
    feed.removeChild(feed.lastChild)
  }
}

function showQuestion(q, answer) {
  const section = $('#questionSection')
  section.style.display = 'block'

  $('#questionText').textContent = q.text
  $('#qType').textContent = q.type === 'mc' ? 'MC' : 'TEXT'

  const choicesEl = $('#choices')
  choicesEl.innerHTML = ''
  if (q.choices?.length) {
    q.choices.forEach((c, i) => {
      const div = document.createElement('div')
      div.className = 'choice'
      const letter = String.fromCharCode(65 + i)
      div.textContent = `${letter}) ${c}`
      if (answer && answer.toUpperCase().includes(letter)) {
        div.classList.add('selected')
      }
      choicesEl.appendChild(div)
    })
  }

  if (answer) {
    $('#answerText').textContent = answer
    $('#answerConf').textContent = 'High confidence'
  }
}

// Power button
$('#powerBtn').addEventListener('click', async () => {
  isRunning = !isRunning
  await chrome.storage.local.set({ running: isRunning })
  updateStatus()

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (tab) chrome.tabs.sendMessage(tab.id, { type: 'toggle' })

  if (isRunning) {
    addFeedItem('Auto mode started', 'advance')
  } else {
    addFeedItem('Paused', 'skip')
  }
})

// Quick actions
$('#panelSolve').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (tab) chrome.tabs.sendMessage(tab.id, { type: 'solve' })
})
$('#panelSkip').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (tab) chrome.tabs.sendMessage(tab.id, { type: 'skip' })
})
$('#panelNext').addEventListener('click', async () => {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true })
  if (tab) chrome.tabs.sendMessage(tab.id, { type: 'advance' })
})

// Listen for messages from content script
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'feedItem') {
    addFeedItem(msg.title, msg.feedType)
  }
  if (msg.type === 'question') {
    showQuestion(msg.question, msg.answer)
  }
})

// Live stat updates
chrome.storage.onChanged.addListener((changes) => {
  if (changes.stats) {
    const stats = changes.stats.newValue
    $('#panelAnswered').textContent = stats.answered || 0
    $('#panelAdvanced').textContent = stats.advanced || 0
    $('#panelSaved').textContent = ((stats.answered || 0) * 0.02).toFixed(1) + 'h'
  }
  if (changes.platform) {
    $('#platformName').textContent = changes.platform.newValue
  }
})

init()
