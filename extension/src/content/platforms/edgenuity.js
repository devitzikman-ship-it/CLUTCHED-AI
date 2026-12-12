const edgenuity = {
  name: 'Edgenuity',
  match: () => location.hostname.includes('edgenuity.com'),

  detectQuestion() {
    const questionEl =
      document.querySelector('.question-container .question-stem') ||
      document.querySelector('.question_text') ||
      document.querySelector('[class*="question"]  p') ||
      document.querySelector('.prompt')

    if (!questionEl) return null

    const text = questionEl.innerText.trim()
    if (!text || text.length < 5) return null

    const choices = []
    const choiceEls =
      document.querySelectorAll('.answer-choice-label') ||
      document.querySelectorAll('.answers-container label') ||
      document.querySelectorAll('[class*="answer"] label')

    choiceEls.forEach(el => {
      const t = el.innerText.trim()
      if (t) choices.push(t)
    })

    return { text, choices, type: choices.length > 0 ? 'mc' : 'text' }
  },

  async fillAnswer(answer) {
    const choiceEls = document.querySelectorAll('.answer-choice-label, .answers-container label, [class*="answer"] label')

    if (choiceEls.length > 0) {
      const letter = answer.replace(/[^A-Za-z]/g, '').toUpperCase()
      const idx = letter.charCodeAt(0) - 65
      if (idx >= 0 && idx < choiceEls.length) {
        choiceEls[idx].click()
        return true
      }
      for (const el of choiceEls) {
        if (el.innerText.trim().toLowerCase().includes(answer.toLowerCase())) {
          el.click()
          return true
        }
      }
    }

    const input = document.querySelector('.question-container input, .question-container textarea')
    if (input) {
      setNativeValue(input, answer)
      return true
    }

    return false
  },

  getAdvanceButton() {
    return (
      document.querySelector('[class*="next-btn"]') ||
      document.querySelector('button[class*="next"]') ||
      document.querySelector('.footer-container .nav-button-next') ||
      document.querySelector('[aria-label="Next"]') ||
      document.querySelector('#NextButton')
    )
  },

  getSubmitButton() {
    return (
      document.querySelector('[class*="submit"]') ||
      document.querySelector('button[type="submit"]') ||
      document.querySelector('#SubmitButton')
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
  if (setter) {
    setter.call(el, value)
  } else {
    el.value = value
  }
  el.dispatchEvent(new Event('input', { bubbles: true }))
  el.dispatchEvent(new Event('change', { bubbles: true }))
}
