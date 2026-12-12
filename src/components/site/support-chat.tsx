'use client'

import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { ArrowUp, Bot, MessageCircle, User, X, Sparkles } from 'lucide-react'
import { cn } from '@/lib/cn'

type Message = { role: 'user' | 'assistant'; text: string }

const GREETINGS = [
  "yo what's good 👋 i'm clutch, your ai wingman. ready to ace everything? lmao what do u need",
  "heyyy 🫡 clutch here. exams? homework? existential dread? i got u. what's up",
  "sup 😎 i'm clutch. think of me as the friend who actually paid attention in class. how can i help",
]

const KNOWLEDGE: Record<string, string> = {
  install: "ez  -  download the .zip from your account, unzip, drag into Applications, sign in. literally takes 30 seconds. you got this 🫡",
  key: "your license key was sent to your phone/email after you bought. check your account page too  -  it's that XXXX-XXXX-XXXX-XXXX looking thing",
  hotkey: "shift+space shows/hides the overlay. you can change it in Settings > Hotkey if that doesn't vibe with you",
  undetected: "completely invisible bestie. screen capture excluded, process hidden, zero trace. we stay ahead of every proctor update. your secret's safe 🤫",
  lockdown: "lockdown browser? respondus? examity? proctoru? yea we work above all of them. they literally cannot see us lol",
  credits: "our API usage is super light  -  fast mode = 1 credit, smart mode = 3. most students get through entire exams on a single pack. you're chilling 😌",
  cancel: "account > manage billing > cancel. your credits stay active til they run out tho. no hard feelings we'll be here when finals hit 😂",
  screenshot: "cmd+shift+s or hit the camera button. snap your question, ai reads it, boom answer. faster than your classmate googling it",
  models: "we run gpt-4o, gemini, and claude. the best model gets picked automatically for each question. triple threat 🧠",
  auto: "clutched auto is the chrome extension  -  it auto-answers quizzes, assignments, entire courses. installs in 2 clicks. your homework does itself fr fr",
  sms: "text our number and tell us to do your work. we log in, do it, text you 'done'. even works while your laptop's closed. we're built different 😤",
}

function findAnswer(input: string): string {
  const lower = input.toLowerCase()
  for (const [key, answer] of Object.entries(KNOWLEDGE)) {
    if (lower.includes(key)) return answer
  }
  if (/pric|cost|how much|plan/.test(lower)) return "day pass is $4.99 (50 credits), weekly is $14.99 (200 credits), monthly is $29.99 (600 credits + best value). cheaper than a redbull habit and way more useful 💀"
  if (/refund|money back/.test(lower)) return "dm us about refunds  -  we handle them case by case. type 'talk to a human' and i'll grab someone from the team real quick"
  if (/human|agent|person|real|support|help me/.test(lower)) return "bet, let me grab a human for you. they'll slide in shortly. anything else while we wait? 🫡"
  if (/mac|device|computer/.test(lower)) return "you can run it on up to 3 macs with one license. manage your devices from the account page"
  if (/update|version/.test(lower)) return "we auto-update constantly to stay ahead of proctor updates. you don't gotta do anything  -  just keep vibing"
  if (/not work|broken|error|bug|issue|problem/.test(lower)) return "ok let's fix this real quick: 1) macos 14+? 2) restart the app 3) check wifi 4) re-enter your key. still broken? type 'talk to a human' and we'll sort it out 🛠️"
  if (/hi|hey|hello|sup|yo|what's up/.test(lower)) return "yooo what's good!! how can i help you crush it today? 😎"
  if (/thanks|thank|thx|ty/.test(lower)) return "you're welcome fam!! now go get that A 🎓✨"
  if (/exam|test|final/.test(lower)) return "exams are literally what we were built for. download the mac app, fire it up during your test, and ask anything. proctors can't see us. you're golden 🥇"
  if (/homework|assignment|coursework/.test(lower)) return "get the clutched auto chrome extension  -  it auto-detects and answers everything on canvas, edgenuity, blackboard, you name it. homework speedrun any% 🏃‍♂️💨"
  return "hmm not sure about that one tbh 🤔 try rephrasing or type 'talk to a human' and i'll get you someone who knows everything"
}

export function SupportChat() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [dots, setDots] = useState('')
  const bottom = useRef<HTMLDivElement>(null)
  const hasGreeted = useRef(false)

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  useEffect(() => {
    if (!typing) return
    const id = setInterval(() => {
      setDots(d => d.length >= 3 ? '' : d + '.')
    }, 400)
    return () => clearInterval(id)
  }, [typing])

  useEffect(() => {
    if (open && !hasGreeted.current) {
      hasGreeted.current = true
      setTyping(true)
      const delay = 500 + Math.random() * 500
      const timer = setTimeout(() => {
        const greeting = GREETINGS[Math.floor(Math.random() * GREETINGS.length)] ?? GREETINGS[0] ?? ''
        setMessages([{ role: 'assistant', text: greeting }])
        setTyping(false)
      }, delay)
      return () => clearTimeout(timer)
    }
  }, [open])

  const send = useCallback(async (text: string) => {
    if (!text.trim()) return
    setMessages(prev => [...prev, { role: 'user', text: text.trim() }])
    setInput('')
    setTyping(true)

    await new Promise(r => setTimeout(r, 400 + Math.random() * 600))

    const answer = findAnswer(text)
    setMessages(prev => [...prev, { role: 'assistant', text: answer }])
    setTyping(false)
  }, [])

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    void send(input)
  }

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      void send(input)
    }
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="press group fixed right-5 bottom-5 z-50 grid size-14 place-items-center rounded-full bg-accent text-on-accent shadow-[var(--shadow-lg)] transition-transform hover:scale-110 active:scale-95"
        aria-label="Open support chat"
      >
        <MessageCircle className="size-6 transition-transform group-hover:rotate-12" />
      </button>
    )
  }

  return (
    <div
      className="fixed right-5 bottom-5 z-50 flex w-[min(380px,calc(100vw-40px))] flex-col overflow-hidden rounded-panel border border-glass-border shadow-[var(--shadow-lg)]"
      style={{
        background: 'linear-gradient(170deg, color-mix(in srgb, var(--brand-violet) 6%, var(--c-glass-fill-strong)), var(--c-glass-fill-strong) 50%)',
        backdropFilter: 'blur(32px) saturate(1.6)',
        animation: 'chat-enter 300ms cubic-bezier(0.34, 1.56, 0.64, 1)',
      }}
    >
      <style>{`
        @keyframes chat-enter {
          from { opacity: 0; transform: translateY(16px) scale(0.95); }
          to { opacity: 1; transform: none; }
        }
        @keyframes msg-in {
          from { opacity: 0; transform: translateY(6px); }
          to { opacity: 1; transform: none; }
        }
      `}</style>

      <div className="flex items-center justify-between border-b border-divider px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <span className="grid size-9 place-items-center rounded-full bg-gradient-to-br from-brand-violet to-brand-cyan">
              <Sparkles className="size-4 text-on-accent" />
            </span>
            <span className="absolute -right-0.5 -bottom-0.5 size-3 rounded-full border-2 border-[var(--c-page)] bg-green-400" />
          </div>
          <div>
            <p className="t-label text-ink">Clutch</p>
            <p className="text-[11px] font-medium text-green-400">online &middot; replies instantly</p>
          </div>
        </div>
        <button onClick={() => setOpen(false)} className="press grid size-8 place-items-center rounded-full hover:bg-glass-fill" aria-label="Close chat">
          <X className="size-4 text-ink-2" />
        </button>
      </div>

      <div className="flex max-h-[360px] min-h-[240px] flex-col gap-3 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <div
            key={i}
            className={cn('flex gap-2', m.role === 'user' ? 'flex-row-reverse' : 'flex-row')}
            style={{ animation: 'msg-in 250ms cubic-bezier(0.2, 0.8, 0.2, 1) both', animationDelay: `${i * 50}ms` }}
          >
            <span className={cn(
              'mt-0.5 grid size-7 shrink-0 place-items-center rounded-full',
              m.role === 'user'
                ? 'bg-gradient-to-br from-brand-cyan to-brand-violet'
                : 'bg-gradient-to-br from-brand-violet to-brand-pink',
            )}>
              {m.role === 'user'
                ? <User className="size-3.5 text-on-accent" />
                : <Sparkles className="size-3.5 text-on-accent" />}
            </span>
            <p className={cn(
              't-body-sm max-w-[80%] rounded-2xl px-3.5 py-2.5',
              m.role === 'user'
                ? 'bg-accent text-on-accent rounded-tr-sm'
                : 'bg-glass-fill text-ink rounded-tl-sm',
            )}>
              {m.text}
            </p>
          </div>
        ))}
        {typing ? (
          <div className="flex gap-2" style={{ animation: 'msg-in 250ms cubic-bezier(0.2, 0.8, 0.2, 1)' }}>
            <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-violet to-brand-pink">
              <Sparkles className="size-3.5 text-on-accent" />
            </span>
            <p className="t-body-sm rounded-2xl rounded-tl-sm bg-glass-fill px-3.5 py-2.5 text-ink-3">
              typing{dots}
            </p>
          </div>
        ) : null}
        <div ref={bottom} />
      </div>

      <form onSubmit={handleSubmit} className="flex items-end gap-2 border-t border-divider p-3">
        <textarea
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="ask me anything..."
          rows={1}
          className="t-body-sm min-h-[36px] flex-1 resize-none rounded-xl border border-glass-border bg-glass-fill px-3 py-2 text-ink outline-none placeholder:text-ink-3 focus:border-accent"
        />
        <button
          type="submit"
          disabled={!input.trim() || typing}
          className="press grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-r from-brand-violet to-brand-cyan text-on-accent shadow-lg disabled:opacity-40 transition-transform hover:scale-105 active:scale-95"
          aria-label="Send"
        >
          <ArrowUp className="size-4" strokeWidth={2.6} />
        </button>
      </form>
    </div>
  )
}
