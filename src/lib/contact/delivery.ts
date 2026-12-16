/**
 * Acheminement des messages de contact.
 *
 * TODO(AJM): provider d’envoi du formulaire de contact. Aucun fournisseur n’est
 * choisi ni implémenté (pas de Resend / SendGrid… sans validation). Pour en ajouter un,
 * implémenter `ContactDelivery` et l’enregistrer ci-dessous, puis définir CONTACT_DELIVERY.
 *
 * Sans fournisseur, le formulaire répond « indisponible » et invite à écrire par e-mail :
 * aucun message n’est perdu silencieusement.
 */
import type { ContactInput } from './schema'

export interface ContactDelivery {
  readonly name: string
  send(message: ContactInput & { locale: string }): Promise<void>
}

/** Développement uniquement : journalise la réception SANS le contenu du message. */
const logDelivery: ContactDelivery = {
  name: 'log',
  async send(message) {
    console.info(
      `[contact] message reçu (dev) — sujet=${message.subject} locale=${message.locale} longueur=${message.message.length}`,
    )
  },
}

const deliveries: Record<string, ContactDelivery> = { log: logDelivery }

export function getContactDelivery(): ContactDelivery | null {
  const name = process.env.CONTACT_DELIVERY?.trim()
  if (!name || !Object.hasOwn(deliveries, name)) return null
  const delivery = deliveries[name]
  if (!delivery) return null
  if (delivery.name === 'log' && process.env.NODE_ENV === 'production') return null
  return delivery
}
