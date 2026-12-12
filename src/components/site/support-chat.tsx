'use client'

import { useCallback, useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react'
import { ArrowUp, Bot, MessageCircle, User, X } from 'lucide-react'
import { cn } from '@/lib/cn'
import { Button } from '@/components/ui/button'

type Message = { role: 'user' | 'assistant' | 'system'; text: string }

const INITIAL: Message = {
  role: 'assistant',
  text: "Hey! I'm Clutch, the Clutched AI support bot. I can help with setup, billing, and troubleshooting. What's up?",
}

const KNOWLEDGE: Record<string, string> = {
  install: 'Download the .dmg from your account page, drag Clutched AI into Applications, then open it and sign in with your license key. It takes under a minute.',
  key: 'Your license key was sent to your phone/email after purchase. You can also find it on your account page. It looks like XXXX-XXXX-XXXX-XXXX.',
  hotkey: 'Press Shift+Space to show/hide the overlay. You can change this in Settings > Hotkey.',
  undetected: "Clutched AI is completely invisible to proctoring software. Screen capture is excluded, the process is hidden, and there's zero trace. We push updates constantly to stay ahead.",
  lockdown: 'Yes, Clutched AI works above LockDown Browser, Respondus, Examity, ProctorU, and all major proctoring software.',
  credits: 'Our API usage is super light — Fast mode uses just 1 credit, Smart mode uses 3. We run everything through optimized skills so you barely burn through credits. Most students get through entire exams on a single pack. Check your balance in the app or on your account page.',
  cancel: 'You can cancel anytime from the Stripe billing portal. Go to Account > Manage billing. Your credits stay active until they run out.',
  screenshot: 'Press the camera button or use Cmd+Shift+S to screenshot your exam question. The AI reads it and gives you the answer instantly.',
  models: 'We use Claude 3.5 Sonnet, GPT-4o, and Gemini Pro. The best model is picked automatically for each question type.',
  billing: 'Your card is saved for future purchases. If you run out of credits, you can buy more anytime from the pricing page.',
}

function findAnswer(input: string): string {
  const lower = input.toLowerCase()
  for (const [key, answer] of Object.entries(KNOWLEDGE)) {
    if (lower.includes(key)) return answer
  }
  if (/pric|cost|how much|plan/.test(lower)) return 'We have three plans: Day Pass ($4.99/day, 50 credits), Weekly ($14.99/week, 200 credits), and Monthly ($29.99/month, 600 credits, best value). Check the pricing page for details.'
  if (/refund|money back/.test(lower)) return "Contact us for refund requests. We handle them case by case. Reply 'talk to a human' and I'll connect you with our team."
  if (/human|agent|person|real|support|help me/.test(lower)) return "I'll escalate this to our support team. They'll get back to you shortly. In the meantime, is there anything else I can help with?"
  if (/mac|device|computer/.test(lower)) return 'You can use your license on up to 3 Macs. Manage your devices from the account page.'
  if (/update|version/.test(lower)) return 'Clutched AI auto-updates. We push patches constantly to stay ahead of proctor updates. You can check your version in the app menu bar.'
  if (/not work|broken|error|bug|issue|problem/.test(lower)) return "Try these: 1) Make sure you're on macOS 13+. 2) Restart the app. 3) Check your internet connection. 4) Re-enter your license key. If it still doesn't work, type 'talk to a human' and I'll connect you with support."
  return "I'm not sure about that one. Type 'talk to a human' and I'll connect you with our support team, or try rephrasing your question."
}

export function SupportChat() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState<Message[]>([INITIAL])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const bottom = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, typing])

  const send = useCallback(async (text: string) => {
    if (!text.trim()) return
    const userMsg: Message = { role: 'user', text: text.trim() }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setTyping(true)

    await new Promise((r) => setTimeout(r, 600 + Math.random() * 800))

    const answer = findAnswer(text)
    setMessages((prev) => [...prev, { role: 'assistant', text: answer }])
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
        className="press fixed right-5 bottom-5 z-50 grid size-14 place-items-center rounded-full bg-accent text-on-accent shadow-[var(--shadow-lg)]"
        aria-label="Open support chat"
      >
        <MessageCircle className="size-6" />
      </button>
    )
  }

  return (
    <div className="fixed right-5 bottom-5 z-50 flex w-[min(380px,calc(100vw-40px))] flex-col overflow-hidden rounded-panel border border-glass-border bg-glass-fill-strong shadow-[var(--shadow-lg)]">
      {/* header */}
      <div className="flex items-center justify-between border-b border-divider px-4 py-3">
        <div className="flex items-center gap-2">
          <Bot className="size-5 text-accent" />
          <div>
            <p className="t-label text-ink">Clutch Support</p>
            <p className="text-[11px] text-success">Online</p>
          </div>
        </div>
        <button onClick={() => setOpen(false)} className="press grid size-8 place-items-center rounded-full hover:bg-glass-fill" aria-label="Close chat">
          <X className="size-4 text-ink-2" />
        </button>
      </div>

      {/* messages */}
      <div className="flex max-h-[360px] min-h-[240px] flex-col gap-3 overflow-y-auto p-4">
        {messages.map((m, i) => (
          <div key={i} className={cn('flex gap-2', m.role === 'user' ? 'flex-row-reverse' : 'flex-row')}>
            <span className={cn('mt-0.5 grid size-7 shrink-0 place-items-center rounded-full', m.role === 'user' ? 'bg-accent' : 'bg-glass-fill')}>
              {m.role === 'user' ? <User className="size-3.5 text-on-accent" /> : <Bot className="size-3.5 text-accent" />}
            </span>
            <p className={cn(
              't-body-sm max-w-[80%] rounded-card px-3 py-2',
              m.role === 'user' ? 'bg-accent text-on-accent' : 'bg-glass-fill text-ink',
            )}>
              {m.text}
            </p>
          </div>
        ))}
        {typing ? (
          <div className="flex gap-2">
            <span className="mt-0.5 grid size-7 shrink-0 place-items-center rounded-full bg-glass-fill">
              <Bot className="size-3.5 text-accent" />
            </span>
            <p className="t-body-sm rounded-card bg-glass-fill px-3 py-2 text-ink-3">Typing...</p>
          </div>
        ) : null}
        <div ref={bottom} />
      </div>

      {/* input */}
      <form onSubmit={handleSubmit} className="flex items-end gap-2 border-t border-divider p-3">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask anything..."
          rows={1}
          className="t-body-sm min-h-[36px] flex-1 resize-none rounded-field border border-glass-border bg-glass-fill px-3 py-2 text-ink outline-none placeholder:text-ink-3 focus:border-accent"
        />
        <button
          type="submit"
          disabled={!input.trim() || typing}
          className="press grid size-9 shrink-0 place-items-center rounded-full bg-accent text-on-accent disabled:opacity-40"
          aria-label="Send"
        >
          <ArrowUp className="size-4" strokeWidth={2.6} />
        </button>
      </form>
    </div>
  )
}
