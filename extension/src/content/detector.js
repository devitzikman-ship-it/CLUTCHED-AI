const PLATFORMS = [edgenuity, canvas, generic]
let platform = null
let running = false
let answeredCount = 0
let fab = null

function detectPlatform() {
  for (const p of PLATFORMS) {
    if (p.match()) { platform = p; break }
  }
  if (platform) {
    console.log(`[Clutched Auto] Detected: ${platform.name}`)
    chrome.runtime.sendMessage({ type: 'platform', name: platform.name })
  }
}

function createFab() {
  if (fab) return
  fab = document.createElement('div')
  fab.id = 'clutched-auto-fab'
  fab.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/></svg>`
  fab.title = 'Clutched Auto'
  fab.addEventListener('click', toggleAuto)
  document.body.appendChild(fab)
}

function showToast(title, body, status = '', statusClass = '') {
  let toast = document.getElementById('clutched-auto-toast')
  if (toast) toast.remove()

  toast = document.createElement('div')
  toast.id = 'clutched-auto-toast'
  toast.innerHTML = `
    <p class="toast-title">${title}</p>
    ${body ? `<p class="toast-body">${body}</p>` : ''}
    ${status ? `<div class="toast-status ${statusClass}">${statusClass === 'working' ? '<span class="spinner"></span>' : ''}${status}</div>` : ''}
  `
  document.body.appendChild(toast)

  setTimeout(() => toast?.remove(), 4000)
}

function showProgress(answered, total) {
  let el = document.getElementById('clutched-auto-progress')
  if (!el) {
    el = document.createElement('div')
    el.id = 'clutched-auto-progress'
    document.body.appendChild(el)
  }
  const pct = total > 0 ? Math.round((answered / total) * 100) : 0
  el.innerHTML = `
    <div class="progress-header">
      <span class="progress-title">Working...</span>
      <span class="progress-count">${answered}/${total}</span>
    </div>
    <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
    <div class="progress-status"><span class="dot"></span>Auto-answering</div>
  `
}

function hideProgress() {
  document.getElementById('clutched-auto-progress')?.remove()
}

function sleep(ms) {
  return new Promise(r => setTimeout(r, ms))
}

function randomDelay(min = 300, max = 800) {
  return sleep(min + Math.random() * (max - min))
}

async function getSettings() {
  return new Promise(resolve => {
    chrome.runtime.sendMessage({ type: 'getSettings' }, resolve)
  })
}

async function solveCurrentQuestion() {
  if (!platform) return false

  const question = platform.detectQuestion()
  if (!question) return false

  showToast('Solving...', question.text.slice(0, 80) + (question.text.length > 80 ? '...' : ''), 'Thinking', 'working')

  try {
    const response = await new Promise((resolve, reject) => {
      chrome.runtime.sendMessage(
        { type: 'askAI', question: question.text, choices: question.choices },
        (res) => res?.error ? reject(new Error(res.error)) : resolve(res.answer)
      )
    })

    const filled = await platform.fillAnswer(response)

    if (filled) {
      answeredCount++
      chrome.runtime.sendMessage({ type: 'stat', key: 'answered' })
      showToast('Answered', `${response}`, 'Done', '')
      return true
    } else {
      showToast('Got answer', response, 'Could not auto-fill', 'error')
      return false
    }
  } catch (err) {
    showToast('Error', err.message, 'Failed', 'error')
    return false
  }
}

async function autoLoop() {
  if (!running || !platform) return

  const settings = await getSettings()
  const speeds = { careful: [1500, 3000], fast: [300, 800], instant: [50, 150] }
  const [min, max] = speeds[settings.speed] || speeds.fast

  while (running) {
    // Try to skip videos first
    platform.skipVideo?.()

    const question = platform.detectQuestion()
    if (question) {
      await solveCurrentQuestion()
      await randomDelay(min, max)

      // Try to submit
      if (settings.autoAdvance) {
        const submitBtn = platform.getSubmitButton()
        if (submitBtn) {
          submitBtn.click()
          await randomDelay(min, max)
        }

        // Try to advance
        const nextBtn = platform.getAdvanceButton()
        if (nextBtn) {
          nextBtn.click()
          chrome.runtime.sendMessage({ type: 'stat', key: 'advanced' })
          await randomDelay(min * 2, max * 2)
        }
      }
    } else {
      // No question found — might be a video or transition page
      platform.skipVideo?.()

      if (settings.autoAdvance) {
        const nextBtn = platform.getAdvanceButton()
        if (nextBtn) {
          nextBtn.click()
          chrome.runtime.sendMessage({ type: 'stat', key: 'advanced' })
          await randomDelay(min, max)
        }
      }

      await randomDelay(1000, 2000)
    }
  }
}

function toggleAuto() {
  running = !running
  fab?.classList.toggle('active', running)

  if (running) {
    showToast('Clutched Auto', `Running on ${platform?.name || 'this page'}`, 'Active', 'working')
    autoLoop()
  } else {
    hideProgress()
    showToast('Paused', 'Click the bolt to resume', '', '')
  }

  chrome.runtime.sendMessage({ type: 'running', value: running })
}

// Listen for commands from popup/background
chrome.runtime.onMessage.addListener((msg) => {
  if (msg.type === 'toggle') toggleAuto()
  if (msg.type === 'solve') solveCurrentQuestion()
  if (msg.type === 'skip') platform?.skipVideo?.()
  if (msg.type === 'advance') {
    const btn = platform?.getAdvanceButton()
    if (btn) btn.click()
  }
})

// Init
detectPlatform()
createFab()
