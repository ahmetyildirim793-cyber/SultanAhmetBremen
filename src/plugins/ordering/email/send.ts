import type { Payload } from 'payload'
import type { Mail } from './templates'

/**
 * Sends a mail without ever failing the calling operation.
 * Without a configured email adapter Payload only logs the mail.
 */
export async function sendMailSafe(payload: Payload, to: string | null | undefined, mail: Mail): Promise<void> {
  if (!to) return
  try {
    await payload.sendEmail({ to, subject: mail.subject, html: mail.html, text: mail.text })
  } catch (err) {
    payload.logger.error({ err, to, subject: mail.subject }, '[ordering] e-mail could not be sent')
  }
}
