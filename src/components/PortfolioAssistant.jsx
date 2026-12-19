import { useCallback, useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { ArrowRight, Bot, MessageCircle, SendHorizontal, X } from 'lucide-react'
import { HELP, answerQuestion, quickPrompts } from '@/lib/assistantEngine'
import { useNavigation } from '@/hooks/useNavigation'
import SocialIcon from '@/components/icons/SocialIcon'
import CopyButton from '@/components/CopyButton'
import MailtoLink from '@/components/MailtoLink'

const THINK_MS = 380 // brief "typing" beat for feel; the answer itself is local & instant

let messageId = 0
const botMessage = (reply) => ({ id: ++messageId, from: 'bot', ...reply })
const userMessage = (text) => ({ id: ++messageId, from: 'user', text })

const greeting = botMessage({
  text: "Hi! I'm the YASIR.EXE assistant. I answer from this portfolio's own data — no external AI, no guessing.",
  bullets: HELP.bullets,
})

/**
 * Floating, toggleable chat widget. Answers come from the local rule engine
 * (src/lib/assistantEngine.js), grounded only in src/data. No API keys,
 * no network requests. Action buttons in replies jump to sections through
 * the shared navigation store, so the navbar and universe stay in sync.
 */
export default function PortfolioAssistant() {
  const { navigateTo } = useNavigation()
  const reducedMotion = useReducedMotion() ?? false
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState([greeting])
  const [input, setInput] = useState('')
  const [thinking, setThinking] = useState(false)
  const inputRef = useRef(null)
  const listRef = useRef(null)
  const toggleRef = useRef(null)
  const timer = useRef(0)

  const close = useCallback(() => {
    setOpen(false)
    toggleRef.current?.focus()
  }, [])

  // Focus the input on open; Escape closes
  useEffect(() => {
    if (!open) return
    const frame = requestAnimationFrame(() => inputRef.current?.focus())
    const onKey = (e) => e.key === 'Escape' && close()
    window.addEventListener('keydown', onKey)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('keydown', onKey)
    }
  }, [open, close])

  // Keep the newest message in view
  useEffect(() => {
    const el = listRef.current
    if (el) el.scrollTop = el.scrollHeight
  }, [messages, thinking])

  useEffect(() => () => clearTimeout(timer.current), [])

  const ask = (question) => {
    const q = question.trim()
    if (!q || thinking) return
    setMessages((m) => [...m, userMessage(q)])
    setInput('')
    const reply = () => {
      setMessages((m) => [...m, botMessage(answerQuestion(q))])
      setThinking(false)
    }
    if (reducedMotion) reply()
    else {
      setThinking(true)
      timer.current = setTimeout(reply, THINK_MS)
    }
  }

  const goTo = (sectionId) => {
    setOpen(false)
    navigateTo(sectionId)
  }

  return (
    <>
      {/* Toggle button */}
      <button
        ref={toggleRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-controls="portfolio-assistant"
        aria-label={open ? 'Close portfolio assistant' : 'Open portfolio assistant'}
        className="glass fixed right-4 bottom-4 z-40 flex size-14 items-center justify-center rounded-full text-accent shadow-glow-accent transition-transform duration-300 hover:scale-105 sm:right-6 sm:bottom-6"
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            id="portfolio-assistant"
            role="dialog"
            aria-label="Portfolio assistant"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.98 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="glass-strong fixed inset-x-3 bottom-22 z-[60] flex max-h-[70dvh] flex-col overflow-hidden rounded-3xl sm:inset-x-auto sm:right-6 sm:bottom-24 sm:w-96"
          >
            {/* Header */}
            <div className="flex items-center gap-3 border-b border-line px-4 py-3">
              <div className="flex size-9 items-center justify-center rounded-xl bg-primary/15 text-accent">
                <Bot size={18} aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold">Portfolio Assistant</p>
                <p className="font-mono text-[10px] tracking-wider text-fg-muted uppercase">
                  Local · answers from portfolio data only
                </p>
              </div>
              <button
                type="button"
                onClick={close}
                aria-label="Close assistant"
                className="rounded-full p-1.5 text-fg-muted transition-colors hover:bg-surface hover:text-fg"
              >
                <X size={18} />
              </button>
            </div>

            {/* Messages */}
            <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-4" aria-live="polite">
              {messages.map((m) =>
                m.from === 'user' ? (
                  <p key={m.id} className="ml-auto max-w-[85%] rounded-2xl rounded-br-md bg-primary/80 px-3.5 py-2 text-sm text-fg">
                    {m.text}
                  </p>
                ) : (
                  <BotBubble key={m.id} message={m} onAction={goTo} />
                ),
              )}
              {thinking && (
                <p className="flex w-16 items-center justify-center gap-1 rounded-2xl rounded-bl-md border border-line bg-surface/70 py-3" aria-label="Assistant is typing">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="size-1.5 animate-bounce rounded-full bg-accent" style={{ animationDelay: `${i * 0.12}s` }} />
                  ))}
                </p>
              )}
            </div>

            {/* Quick prompts */}
            <div className="flex flex-wrap gap-2 border-t border-line px-4 py-3">
              {quickPrompts.map(({ label, prompt }) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => ask(prompt)}
                  className="shrink-0 rounded-full border border-line px-3 py-1 font-mono text-xs text-fg-muted transition-colors hover:border-accent/50 hover:text-accent"
                >
                  {label}
                </button>
              ))}
            </div>

            {/* Input */}
            <form
              onSubmit={(e) => {
                e.preventDefault()
                ask(input)
              }}
              className="flex items-center gap-2 border-t border-line px-3 py-3"
            >
              <label htmlFor="assistant-input" className="sr-only">
                Ask about Yasir's portfolio
              </label>
              <input
                ref={inputRef}
                id="assistant-input"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about skills, projects…"
                autoComplete="off"
                maxLength={200}
                className="flex-1 rounded-xl border border-line bg-bg/60 px-3 py-2 text-sm text-fg outline-none placeholder:text-fg-muted/50 focus:border-accent/60"
              />
              <button
                type="submit"
                disabled={!input.trim() || thinking}
                aria-label="Send question"
                className="flex size-9 items-center justify-center rounded-xl bg-linear-to-r from-primary-strong to-primary text-fg transition-opacity disabled:opacity-40"
              >
                <SendHorizontal size={16} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

/** Structured bot reply: text, optional bullets/footnote, action buttons. */
function BotBubble({ message, onAction }) {
  const { text, bullets, links, footnote, actions } = message
  return (
    <div className="max-w-[92%] rounded-2xl rounded-bl-md border border-line bg-surface/70 px-3.5 py-2.5 text-sm text-fg">
      <p className="leading-relaxed">{text}</p>
      {bullets && (
        <ul className="mt-2 space-y-1">
          {bullets.map((b) => (
            <li key={b} className="flex gap-2 text-fg-muted">
              <span className="mt-2 size-1 shrink-0 rounded-full bg-accent" aria-hidden="true" />
              {b}
            </li>
          ))}
        </ul>
      )}
      {links && (
        <ul className="mt-2 space-y-1.5">
          {links.map((l) => {
            const external = /^https?:/.test(l.href)
            // mailto → MailtoLink (same tab + copies the address on click)
            const LinkTag = l.href.startsWith('mailto:') ? MailtoLink : 'a'
            return (
              <li key={l.href} className="flex items-center gap-1.5">
                <LinkTag
                  href={l.href}
                  target={external ? '_blank' : undefined}
                  rel={external ? 'noopener noreferrer' : undefined}
                  className="group flex min-w-0 flex-1 items-center gap-2 rounded-lg border border-line px-2.5 py-1.5 transition-colors hover:border-accent/50"
                >
                  <SocialIcon name={l.label.toLowerCase() === 'email' ? 'mail' : l.label.toLowerCase()} size={14} className="shrink-0 text-accent" />
                  <span className="text-xs text-fg">{l.label}</span>
                  <span className="truncate text-xs text-fg-muted group-hover:text-accent">{l.detail}</span>
                </LinkTag>
                {l.href.startsWith('mailto:') && <CopyButton text={l.detail} label="Copy email" variant="mini" />}
              </li>
            )
          })}
        </ul>
      )}
      {footnote && <p className="mt-2 text-xs text-fg-muted">{footnote}</p>}
      {actions && (
        <div className="mt-3 flex flex-wrap gap-2">
          {actions.map((a) => (
            <button
              key={a.label}
              type="button"
              onClick={() => onAction(a.sectionId)}
              className="inline-flex items-center gap-1 rounded-lg border border-accent/30 bg-accent/10 px-2.5 py-1 font-mono text-xs text-accent transition-colors hover:bg-accent/20"
            >
              {a.label}
              <ArrowRight size={12} aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
