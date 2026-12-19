import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { Check, CircleAlert, Mail, Send } from 'lucide-react'
import CopyButton from '@/components/CopyButton'
import MailtoLink from '@/components/MailtoLink'
import Section from '@/components/Section'
import SectionHeading from '@/components/SectionHeading'
import Reveal from '@/components/Reveal'
import SocialLinks from '@/components/SocialLinks'
import { siteConfig, socialLinks } from '@/data/siteConfig'
import { isPlaceholderUrl } from '@/data/links'

const EMPTY = { name: '', email: '', message: '' }
/** Whether at least one social link is real (not a '#' placeholder) yet. */
const hasLiveSocial = socialLinks.some((link) => !isPlaceholderUrl(link.href))
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Client-side rules. Returns { field: message } for invalid fields. */
function validate({ name, email, message }) {
  const errors = {}
  if (name.trim().length < 2) errors.name = 'Please enter your name.'
  if (!EMAIL_RE.test(email.trim())) errors.email = 'Please enter a valid email address.'
  if (message.trim().length < 10) errors.message = 'Please write at least 10 characters.'
  return errors
}

const formatMessage = ({ name, email, message }) =>
  `Project inquiry from ${name.trim()} <${email.trim()}>\n\n${message.trim()}`

/**
 * #contact — client inquiry form + direct email + social links.
 *
 * There is NO backend: this site never sends or stores a message, and the
 * UI never claims it does. On a valid submit:
 *  - if siteConfig.contactEmail is set → hands off to the visitor's own
 *    email app with a pre-filled draft (mailto:). Because mailto silently
 *    does nothing on devices without a default mail app (common on
 *    Windows), the status always offers "Copy message" + "Copy email".
 *  - otherwise → explains direct sending isn't connected and offers
 *    "Copy message" so the visitor can paste it into a social DM
 */
export default function ContactSection() {
  const [values, setValues] = useState(EMPTY)
  const [touched, setTouched] = useState({})
  const [status, setStatus] = useState('idle') // idle | mailto | manual

  const errors = validate(values)
  const showError = (field) => touched[field] && errors[field]

  const update = (field) => (e) => {
    setValues((v) => ({ ...v, [field]: e.target.value }))
    if (status !== 'idle') setStatus('idle')
  }
  const blur = (field) => () => setTouched((t) => ({ ...t, [field]: true }))

  const handleSubmit = (e) => {
    e.preventDefault()
    setTouched({ name: true, email: true, message: true })
    const firstInvalid = ['name', 'email', 'message'].find((field) => errors[field])
    if (firstInvalid) {
      // Focus the first invalid field for keyboard/screen-reader users.
      // (Looked up by id: aria-invalid isn't rendered yet in this handler.)
      document.getElementById(`contact-${firstInvalid}`)?.focus()
      return
    }

    if (siteConfig.contactEmail) {
      const subject = encodeURIComponent(`Project inquiry from ${values.name.trim()}`)
      const body = encodeURIComponent(formatMessage(values))
      window.location.href = `mailto:${siteConfig.contactEmail}?subject=${subject}&body=${body}`
      setStatus('mailto')
    } else {
      setStatus('manual')
    }
  }

  return (
    <Section id="contact" labelledBy="contact-title">
      <SectionHeading
        id="contact-title"
        eyebrow="05 // Contact"
        title="Let's build something"
        highlight="spatial"
        intro="Have a project in mind, or a hackathon team to fill? Draft an inquiry below or email me directly."
      />

      <div className="mt-12 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
        {/* ---------- Inquiry form ---------- */}
        <Reveal className="glass rounded-3xl p-6 sm:p-8">
          <form noValidate onSubmit={handleSubmit} className="space-y-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field
                id="contact-name"
                label="Name"
                autoComplete="name"
                value={values.name}
                onChange={update('name')}
                onBlur={blur('name')}
                error={showError('name')}
              />
              <Field
                id="contact-email"
                label="Email"
                type="email"
                autoComplete="email"
                value={values.email}
                onChange={update('email')}
                onBlur={blur('email')}
                error={showError('email')}
              />
            </div>
            <Field
              id="contact-message"
              label="Message"
              multiline
              value={values.message}
              onChange={update('message')}
              onBlur={blur('message')}
              error={showError('message')}
              placeholder="Tell me about your project, timeline and goals…"
            />

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-4">
              <button
                type="submit"
                aria-describedby="contact-form-note"
                className="group inline-flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-linear-to-r from-primary-strong to-primary px-6 py-3 font-medium whitespace-nowrap text-fg transition-shadow duration-300 hover:glow-primary sm:w-auto"
              >
                {siteConfig.contactEmail ? 'Compose email' : 'Prepare message'}
                <Send size={16} className="transition-transform duration-300 group-hover:translate-x-0.5" aria-hidden="true" />
              </button>
              <p id="contact-form-note" className="text-xs text-fg-muted">
                {siteConfig.contactEmail
                  ? 'Nothing is sent from this site — this opens a pre-filled draft in your own email app.'
                  : 'Nothing is sent from this site — this prepares your message to copy.'}
              </p>
            </div>

            {/* Submit result — announced to screen readers */}
            <div aria-live="polite">
              <AnimatePresence mode="wait">
                {status !== 'idle' && (
                  <motion.div
                    key={status}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="rounded-2xl border border-accent/30 bg-accent/10 p-4 text-sm"
                  >
                    {status === 'mailto' ? (
                      <>
                        <p className="flex gap-2 text-fg">
                          <Mail size={18} className="shrink-0 text-accent" aria-hidden="true" />
                          <span>
                            Opening your email app with a pre-filled draft — review it and press send there.
                            <span className="mt-1 block text-fg-muted">
                              Nothing opened? Your device may have no default mail app. Copy the message and
                              email it to <span className="text-fg">{siteConfig.contactEmail}</span>.
                            </span>
                          </span>
                        </p>
                        <div className="mt-3 flex flex-wrap gap-2">
                          <CopyButton text={formatMessage(values)} label="Copy message" />
                          <CopyButton text={siteConfig.contactEmail} label="Copy email" />
                        </div>
                      </>
                    ) : (
                      <>
                        <p className="flex gap-2 text-fg">
                          <CircleAlert size={18} className="shrink-0 text-accent" aria-hidden="true" />
                          {hasLiveSocial
                            ? 'Direct sending isn’t connected yet. Copy your message and reach out through one of the links beside this form.'
                            : 'Direct sending isn’t connected yet, and contact links are coming soon. Copy your message so it’s ready to send.'}
                        </p>
                        <div className="mt-3">
                          <CopyButton text={formatMessage(values)} label="Copy message" />
                        </div>
                      </>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </form>
        </Reveal>

        {/* ---------- Info + socials ---------- */}
        <Reveal delay={0.1} className="glass self-start rounded-3xl p-6 sm:p-8">
          <p className="font-mono text-xs tracking-[0.25em] text-fg-muted uppercase">Open to</p>
          <ul className="mt-4 space-y-3 text-fg">
            <li className="flex items-center gap-3">
              <span className="size-1.5 rounded-full bg-accent shadow-glow-accent" aria-hidden="true" />
              Client projects — 3D &amp; interactive web
            </li>
            <li className="flex items-center gap-3">
              <span className="size-1.5 rounded-full bg-primary" aria-hidden="true" />
              Hackathon teams &amp; collaborations
            </li>
          </ul>

          {siteConfig.contactEmail && (
            <div className="mt-8 border-t border-line pt-6">
              <p className="font-mono text-xs tracking-[0.25em] text-fg-muted uppercase">Email me directly</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                {/* mailto: same tab (no target) + copies the address on click */}
                <MailtoLink
                  href={`mailto:${siteConfig.contactEmail}`}
                  title="Click to email & copy"
                  className="inline-flex min-w-0 items-center gap-2 rounded-lg px-1 py-2 text-sm break-all text-fg transition-colors hover:text-accent"
                >
                  {(copied) => (
                    <>
                      {copied ? (
                        <Check size={16} className="shrink-0 text-accent" aria-hidden="true" />
                      ) : (
                        <Mail size={16} className="shrink-0 text-accent" aria-hidden="true" />
                      )}
                      <span>{siteConfig.contactEmail}</span>
                      {copied && <span className="font-mono text-[11px] text-accent">Copied!</span>}
                    </>
                  )}
                </MailtoLink>
                <CopyButton text={siteConfig.contactEmail} label="Copy email" />
              </div>
            </div>
          )}

          <div className="mt-8 border-t border-line pt-6">
            <p className="font-mono text-xs tracking-[0.25em] text-fg-muted uppercase">Find me on</p>
            <SocialLinks variant="labeled" className="mt-4" />
          </div>
        </Reveal>
      </div>
    </Section>
  )
}

/** Labelled input/textarea with inline, accessible error message. */
function Field({ id, label, multiline = false, error, ...inputProps }) {
  const Control = multiline ? 'textarea' : 'input'
  const errorId = `${id}-error`

  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-mono text-xs tracking-[0.2em] text-fg-muted uppercase">
        {label}
      </label>
      <Control
        id={id}
        name={id}
        rows={multiline ? 5 : undefined}
        required
        aria-invalid={error ? 'true' : 'false'}
        aria-describedby={error ? errorId : undefined}
        className={`w-full resize-y rounded-xl border bg-bg/60 px-4 py-3 text-fg placeholder:text-fg-muted/50 transition-colors duration-300 outline-none focus:bg-bg/80 ${
          error ? 'border-red-400/60 focus:border-red-400' : 'border-line focus:border-accent/60'
        }`}
        {...inputProps}
      />
      {error && (
        <p id={errorId} className="mt-2 text-xs text-red-300">
          {error}
        </p>
      )}
    </div>
  )
}
