import { z } from 'zod'

export const contactSubjects = ['general', 'partnership', 'documents', 'press'] as const
export type ContactSubject = (typeof contactSubjects)[number]

const URL_PATTERN = /https?:\/\/|www\./gi
const HAS_URL = /https?:\/\/|www\./i

/** Validation partagée client / serveur. Les messages d’erreur sont des clés de dictionnaire. */
export const contactSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'name')
    .max(120, 'name')
    .refine((v) => !HAS_URL.test(v), 'name'),
  email: z.string().trim().max(254, 'email').email('email'),
  subject: z.enum(contactSubjects, { message: 'subject' }),
  message: z.string().trim().min(10, 'message').max(5000, 'message'),
  consent: z.literal(true, { message: 'consent' }),
})

export type ContactInput = z.infer<typeof contactSchema>
export type ContactField = keyof ContactInput

/** Champs anti-spam (non affichés) : pot de miel + délai de saisie. */
export const HONEYPOT_FIELD = 'website'
export const MIN_FILL_MS = 2500
export const MAX_BODY_BYTES = 16 * 1024
export const MAX_LINKS_IN_MESSAGE = 3

export function countLinks(text: string): number {
  return (text.match(URL_PATTERN) ?? []).length
}
