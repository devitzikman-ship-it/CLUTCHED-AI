const canvas = {
  name: 'Canvas',
  match: () => location.hostname.includes('instructure.com') || document.querySelector('#application.ic-app') !== null,

  detectQuestion() {
    const questionEl =
      document.querySelector('.question .question_text') ||
      document.querySelector('.quiz-question .question-text') ||
      document.querySelector('.display_question .question_text')

    if (!questionEl) return null

    const text = questionEl.innerText.trim()
    if (!text || text.length < 5) return null

    const choices = []
    const choiceEls = document.querySelectorAll('.question .answer .answer_text, .answer_label')
    choiceEls.forEach(el => {
      const t = el.innerText.trim()
      if (t) choices.push(t)
    })

    const type = choices.length > 0 ? 'mc' :
      document.querySelector('.question textarea, .question input[type="text"]') ? 'text' :
      document.querySelector('.question .matching') ? 'matching' : 'text'

    return { text, choices, type }
  },

  async fillAnswer(answer) {
    const choiceEls = document.querySelectorAll('.question .answer .answer_text, .answer_label')

    if (choiceEls.length > 0) {
      const letter = answer.replace(/[^A-Za-z]/g, '').toUpperCase()
      const idx = letter.charCodeAt(0) - 65

      if (idx >= 0 && idx < choiceEls.length) {
        const radio = choiceEls[idx].closest('.answer')?.querySelector('input[type="radio"]')
        if (radio) { radio.click(); return true }
        choiceEls[idx].click()
        return true
      }

      for (const el of choiceEls) {
        if (el.innerText.trim().toLowerCase().includes(answer.toLowerCase())) {
          const radio = el.closest('.answer')?.querySelector('input[type="radio"]')
          if (radio) { radio.click(); return true }
          el.click()
          return true
        }
      }
    }

    const input = document.querySelector('.question textarea, .question input[type="text"]')
    if (input) {
      setNativeValue(input, answer)
      return true
    }

    return false
  },

  getAdvanceButton() {
    return (
      document.querySelector('.submit_button, #submit_quiz_button') ||
      document.querySelector('.next-question') ||
      document.querySelector('button.btn-primary[type="submit"]')
    )
  },

  getSubmitButton() {
    return document.querySelector('#submit_quiz_button, .submit_button')
  },

  skipVideo() {
    const video = document.querySelector('video')
    if (video && video.duration) {
      video.currentTime = video.duration - 0.5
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
