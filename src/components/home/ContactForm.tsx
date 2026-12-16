'use client'

import { type FormEvent, useEffect, useRef, useState } from 'react'

import { Glyph } from '@/components/ui/Glyph'
import { cx } from '@/lib/cx'
import {
  contactSchema,
  contactSubjects,
  HONEYPOT_FIELD,
  type ContactField,
  type ContactSubject,
} from '@/lib/contact/schema'
import type { Dictionary, Locale } from '@/lib/i18n'

type Labels = Dictionary['contact']
type Status =
  | { state: 'idle' }
  | { state: 'sending' }
  | { state: 'success' }
  | { state: 'error'; message: string }

const fieldOrder: ContactField[] = ['name', 'email', 'subject', 'message', 'consent']

function interpolate(template: string, email: string) {
  return template.replace('{email}', email)
}

const NO_PROJECTS: Record<string, string> = {}

function isSubject(value: string | null): value is ContactSubject {
  return contactSubjects.includes(value as ContactSubject)
}

/**
 * Formulaire de contact. Fonctionne sans JavaScript (POST classique vers /api/contact) ;
 * avec JavaScript : validation immédiate, erreurs reliées aux champs, résumé focalisé.
 *
 * Lien pré-rempli depuis une page projet (D15) : `?sujet=<sujet>&projet=<slug>#contact`
 * sélectionne le sujet et amorce le message avec le nom du projet. Lu au montage (la page
 * d’accueil reste statique) ; seules les valeurs connues sont reprises.
 */
export function ContactForm({
  locale,
  labels,
  email,
  projectNames = NO_PROJECTS,
  messagePrefix,
}: {
  locale: Locale
  labels: Labels
  email: string
  /** Slug → nom des projets, pour le paramètre `projet`. */
  projectNames?: Record<string, string>
  /** Gabarit « Projet : {name} ». */
  messagePrefix?: string
}) {
  const [errors, setErrors] = useState<Partial<Record<ContactField, string>>>({})
  const [status, setStatus] = useState<Status>({ state: 'idle' })
  const startedAt = useRef<number>(0)
  const summaryRef = useRef<HTMLDivElement>(null)
  const statusRef = useRef<HTMLDivElement>(null)
  const subjectRef = useRef<HTMLSelectElement>(null)
  const messageRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    startedAt.current = performance.now()
  }, [])

  useEffect(() => {
    const query = new URLSearchParams(window.location.search)
    const subject = query.get('sujet')
    if (isSubject(subject) && subjectRef.current && !subjectRef.current.value) {
      subjectRef.current.value = subject
    }
    const slug = query.get('projet')
    const name = slug && Object.hasOwn(projectNames, slug) ? projectNames[slug] : null
    if (name && messagePrefix && messageRef.current && !messageRef.current.value) {
      messageRef.current.value = `${messagePrefix.replace('{name}', name)}\n\n`
    }
  }, [projectNames, messagePrefix])

  const errorText = (field: ContactField) => {
    const key = errors[field]
    return key ? labels.errors[field] : undefined
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const data = new FormData(form)
    const values = {
      name: String(data.get('name') ?? ''),
      email: String(data.get('email') ?? ''),
      subject: String(data.get('subject') ?? ''),
      message: String(data.get('message') ?? ''),
      consent: data.get('consent') === 'on',
    }
    const parsed = contactSchema.safeParse(values)
    if (!parsed.success) {
      const next: Partial<Record<ContactField, string>> = {}
      for (const issue of parsed.error.issues) next[issue.path[0] as ContactField] ??= issue.message
      setErrors(next)
      setStatus({ state: 'idle' })
      requestAnimationFrame(() => summaryRef.current?.focus())
      return
    }
    setErrors({})
    setStatus({ state: 'sending' })
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...parsed.data,
          locale,
          [HONEYPOT_FIELD]: String(data.get(HONEYPOT_FIELD) ?? ''),
          elapsedMs: Math.round(performance.now() - startedAt.current),
        }),
      })
      const result = (await response.json().catch(() => ({}))) as {
        ok?: boolean
        code?: string
        errors?: Partial<Record<ContactField, string>>
      }
      if (response.ok && result.ok) {
        form.reset()
        setStatus({ state: 'success' })
      } else if (result.errors && Object.keys(result.errors).length) {
        setErrors(result.errors)
        setStatus({ state: 'idle' })
        requestAnimationFrame(() => summaryRef.current?.focus())
        return
      } else {
        const message =
          result.code === 'rateLimited'
            ? labels.errors.rateLimited
            : result.code === 'unavailable'
              ? interpolate(labels.errors.unavailable, email)
              : result.code === 'spam'
                ? labels.errors.spam
                : interpolate(labels.errors.generic, email)
        setStatus({ state: 'error', message })
      }
    } catch {
      setStatus({ state: 'error', message: interpolate(labels.errors.generic, email) })
    }
    requestAnimationFrame(() => statusRef.current?.focus())
  }

  const errorList = fieldOrder.filter((f) => errors[f])
  const inputClass = (field: ContactField) =>
    cx(
      'min-h-12 w-full min-w-0 max-w-full rounded-md border bg-surface px-3 py-2.5 text-base leading-[1.4] text-fg transition-colors focus:border-brand-strong focus:outline-2 focus:outline-offset-0 focus:outline-brand-strong',
      errors[field] ? 'border-danger shadow-[0_0_0_1px_var(--color-danger)]' : 'border-border',
    )

  return (
    <form
      action="/api/contact"
      method="post"
      noValidate
      onSubmit={onSubmit}
      className="grid min-w-0 grid-cols-1 gap-4"
    >
      <input type="hidden" name="locale" value={locale} />
      {/* Pot de miel : invisible pour les humains, ignoré des technologies d’assistance. */}
      <div aria-hidden="true" className="absolute -z-10 size-0 overflow-hidden opacity-0">
        <label>
          Website
          <input type="text" name={HONEYPOT_FIELD} tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {errorList.length ? (
        <div
          ref={summaryRef}
          tabIndex={-1}
          role="alert"
          className="rounded-md border border-danger bg-danger-subtle p-4 text-body-s text-danger"
        >
          <p className="font-semibold">{labels.errorSummary}</p>
          <ul className="mt-2 list-disc ps-5">
            {errorList.map((field) => (
              <li key={field}>
                <a href={`#contact-${field}`} className="underline underline-offset-2">
                  {labels.errors[field]}
                </a>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <div className="grid min-w-0 grid-cols-1 gap-4 min-[521px]:grid-cols-2">
        <Field
          id="contact-name"
          label={labels.name}
          required={labels.required}
          error={errorText('name')}
        >
          <input
            id="contact-name"
            name="name"
            type="text"
            autoComplete="name"
            required
            maxLength={120}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'contact-name-error' : undefined}
            className={inputClass('name')}
          />
        </Field>
        <Field
          id="contact-email"
          label={labels.emailField}
          required={labels.required}
          error={errorText('email')}
        >
          <input
            id="contact-email"
            name="email"
            type="email"
            autoComplete="email"
            inputMode="email"
            dir="ltr"
            required
            maxLength={254}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'contact-email-error' : undefined}
            className={cx(inputClass('email'), 'text-start')}
          />
        </Field>
      </div>

      <Field
        id="contact-subject"
        label={labels.subject}
        required={labels.required}
        error={errorText('subject')}
      >
        <div className="relative min-w-0">
          <select
            ref={subjectRef}
            id="contact-subject"
            name="subject"
            required
            defaultValue=""
            aria-invalid={Boolean(errors.subject)}
            aria-describedby={errors.subject ? 'contact-subject-error' : undefined}
            className={cx(inputClass('subject'), 'appearance-none pe-12')}
          >
            <option value="" disabled>
              {labels.subjectPlaceholder}
            </option>
            {contactSubjects.map((subject) => (
              <option key={subject} value={subject}>
                {labels.subjects[subject]}
              </option>
            ))}
          </select>
          <Glyph
            name="chevron-down"
            size={18}
            className="pointer-events-none absolute end-4 top-1/2 -translate-y-1/2 text-fg-muted"
          />
        </div>
      </Field>

      <Field
        id="contact-message"
        label={labels.message}
        required={labels.required}
        error={errorText('message')}
      >
        <textarea
          ref={messageRef}
          id="contact-message"
          name="message"
          rows={6}
          required
          minLength={10}
          maxLength={5000}
          aria-invalid={Boolean(errors.message)}
          aria-describedby={errors.message ? 'contact-message-error' : undefined}
          className={cx(inputClass('message'), 'min-h-[140px] resize-y')}
        />
      </Field>

      <div>
        <div className="flex items-start gap-2.5">
          <input
            id="contact-consent"
            name="consent"
            type="checkbox"
            required
            aria-invalid={Boolean(errors.consent)}
            aria-describedby={errors.consent ? 'contact-consent-error' : undefined}
            className="mt-[3px] size-5 shrink-0 accent-brand"
          />
          <label htmlFor="contact-consent" className="text-body-s">
            {labels.consent} <RequiredMark label={labels.required} />
          </label>
        </div>
        {errors.consent ? (
          <p id="contact-consent-error" className="mt-2 text-body-s font-medium text-danger">
            {labels.errors.consent}
          </p>
        ) : null}
      </div>

      <div>
        <button
          type="submit"
          disabled={status.state === 'sending'}
          aria-disabled={status.state === 'sending'}
          className="inline-flex min-h-12 items-center rounded-md bg-brand px-[26px] text-button text-on-brand transition-colors hover:bg-brand-hover disabled:opacity-70"
        >
          {status.state === 'sending' ? labels.sending : labels.submit}
        </button>
      </div>

      <div ref={statusRef} tabIndex={-1} aria-live="polite" className="outline-offset-4">
        {status.state === 'success' ? (
          <p
            role="status"
            className="rounded-md border border-success bg-success-subtle p-4 text-body-s text-success"
          >
            {labels.success}
          </p>
        ) : status.state === 'error' ? (
          <p
            role="alert"
            className="rounded-md border border-danger bg-danger-subtle p-4 text-body-s text-danger"
          >
            {status.message}
          </p>
        ) : null}
      </div>
    </form>
  )
}

function Field({
  id,
  label,
  required,
  error,
  children,
}: {
  id: string
  label: string
  required: string
  error?: string
  children: React.ReactNode
}) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-1.5">
      <label htmlFor={id} className="text-body-s font-medium">
        {label} <RequiredMark label={required} />
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="text-body-s font-medium text-danger">
          {error}
        </p>
      ) : null}
    </div>
  )
}

/** Astérisque des champs obligatoires (maquette), explicité pour les lecteurs d’écran. */
function RequiredMark({ label }: { label: string }) {
  return (
    <>
      <span aria-hidden="true">*</span>
      <span className="visually-hidden">({label})</span>
    </>
  )
}
