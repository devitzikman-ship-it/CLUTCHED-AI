const generic = {
  name: 'Auto-Detect',
  match: () => true,

  detectQuestion() {
    const selectors = [
      '.question-text', '.question_text', '.questionText',
      '[class*="question"] p', '[class*="prompt"]',
      '.quiz-question', '.assessment-question',
      'fieldset legend', 'label.question',
    ]

    let questionEl = null
    for (const sel of selectors) {
      questionEl = document.querySelector(sel)
      if (questionEl) break
    }

    if (!questionEl) return null

    const text = questionEl.innerText.trim()
    if (!text || text.length < 10) return null

    const choices = []
    const choiceSelectors = [
      '.answer-choice', '.answer_text', '.answer-option',
      '[class*="answer"] label', '[class*="choice"] label',
      'input[type="radio"] + label', 'input[type="radio"] ~ label',
      '.option-text', 'li[class*="option"]',
    ]

    for (const sel of choiceSelectors) {
      const els = document.querySelectorAll(sel)
      if (els.length >= 2) {
        els.forEach(el => {
          const t = el.innerText.trim()
          if (t) choices.push(t)
        })
        break
      }
    }

    return { text, choices, type: choices.length > 0 ? 'mc' : 'text' }
  },

  async fillAnswer(answer) {
    const labels = document.querySelectorAll(
      '.answer-choice, .answer_text, [class*="answer"] label, [class*="choice"] label, input[type="radio"] + label'
    )

    if (labels.length > 0) {
      const letter = answer.replace(/[^A-Za-z]/g, '').toUpperCase()
      const idx = letter.charCodeAt(0) - 65

      if (idx >= 0 && idx < labels.length) {
        const radio = labels[idx].closest('li, div')?.querySelector('input[type="radio"]')
        if (radio) { radio.click(); return true }
        labels[idx].click()
        return true
      }

      for (const el of labels) {
        if (el.innerText.trim().toLowerCase().includes(answer.toLowerCase())) {
          el.click()
          return true
        }
      }
    }

    const input = document.querySelector(
      '[class*="question"] textarea, [class*="question"] input[type="text"], [class*="answer"] input[type="text"]'
    )
    if (input) {
      setNativeValue(input, answer)
      return true
    }

    return false
  },

  getAdvanceButton() {
    const selectors = [
      'button[class*="next"]', '[aria-label*="Next"]', '[aria-label*="next"]',
      'button[class*="submit"]', 'input[type="submit"]',
      '.btn-next', '.next-button', '#nextButton',
      'a[class*="next"]',
    ]
    for (const sel of selectors) {
      const btn = document.querySelector(sel)
      if (btn) return btn
    }
    return null
  },

  getSubmitButton() {
    return (
      document.querySelector('button[type="submit"], input[type="submit"]') ||
      document.querySelector('[class*="submit"]:not([class*="next"])')
    )
  },

  skipVideo() {
    const video = document.querySelector('video')
    if (video && video.duration) {
      video.currentTime = video.duration - 0.5
      video.playbackRate = 16
      return true
    }
    return false
  },
}

function setNativeValue(el, value) {
  const proto = Object.getPrototypeOf(el)
  const setter = Object.getOwnPropertyDescriptor(proto, 'value')?.set
  if (setter) setter.call(el, value)
  else el.value = value
  el.dispatchEvent(new Event('input', { bubbles: true }))
  el.dispatchEvent(new Event('change', { bubbles: true }))
}
