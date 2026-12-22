import { randomBytes } from 'crypto'
import type { CollectionAfterChangeHook, CollectionBeforeChangeHook } from 'payload'
import { getRuntimeOptions } from '../options'
import { loadOrderSettings } from '../lib/settings'
import { zonedNow } from '../lib/schedule'
import { sendMailSafe } from '../email/send'
import {
  customerAccepted,
  customerReady,
  customerReceived,
  customerRejected,
  shopNotification,
  type MailOrder,
} from '../email/templates'

export const SKIP_HOOKS = 'orderingSkipHooks'

export const orderBeforeChange: CollectionBeforeChangeHook = async ({ data, originalDoc, operation, req }) => {
  const now = new Date().toISOString()
  const actor = req.user ? String((req.user as any).email ?? (req.user as any).id) : 'Kunde'

  if (operation === 'create') {
    data.publicToken = data.publicToken || randomBytes(18).toString('base64url')
    data.status = data.status || 'new'
    data.statusHistory = [{ status: data.status, at: now, by: actor }]
    return data
  }

  const prev = originalDoc?.status
  if (data.status && data.status !== prev) {
    data.statusHistory = [...(originalDoc?.statusHistory || []), { status: data.status, at: now, by: actor }]
    if (data.status === 'accepted' && !data.estimatedReadyAt && !originalDoc?.estimatedReadyAt) {
      if (originalDoc?.requestedFor) {
        data.estimatedReadyAt = originalDoc.requestedFor
      } else {
        const o = getRuntimeOptions()
        const s = await loadOrderSettings(req.payload, o)
        const lead = s[(originalDoc?.fulfillment as 'pickup' | 'delivery') || 'pickup'].leadTimeMinutes
        data.estimatedReadyAt = new Date(Date.now() + lead * 60_000).toISOString()
      }
    }
  }
  return data
}

export const orderAfterChange: CollectionAfterChangeHook = async ({ doc, previousDoc, operation, req, context }) => {
  if (context?.[SKIP_HOOKS]) return doc
  const o = getRuntimeOptions()
  let order = doc

  if (operation === 'create') {
    // Daily sequence number derived from the monotonic id → race-free.
    const created = new Date(doc.createdAt)
    const { minutes } = zonedNow(created, o.timezone)
    const dayStart = new Date(created.getTime() - minutes * 60_000 - created.getSeconds() * 1000 - created.getMilliseconds())
    const { totalDocs } = await req.payload.count({
      collection: o.slugs.orders as any,
      where: { and: [{ createdAt: { greater_than_equal: dayStart.toISOString() } }, { id: { less_than_equal: doc.id } }] },
      overrideAccess: true,
      req,
    })
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: o.timezone, day: '2-digit', month: '2-digit' }).formatToParts(created)
    const part = (t: string) => parts.find((p) => p.type === t)?.value ?? '00'
    // e.g. "1222-014" = 14th order on 22 December
    const orderNumber = `${part('month')}${part('day')}-${String(totalDocs).padStart(3, '0')}`
    order = await req.payload.update({
      collection: o.slugs.orders as any,
      id: doc.id,
      data: { orderNumber },
      overrideAccess: true,
      req,
      context: { [SKIP_HOOKS]: true },
    })
  }

  const statusChanged = operation === 'update' && previousDoc?.status !== doc.status
  if (operation !== 'create' && !statusChanged) return order
  if (!o.emailEnabled) return order

  const payload = req.payload
  const mailOrder = order as unknown as MailOrder
  const settingsPromise = loadOrderSettings(payload, o)

  // Fire and forget – mails must never block or fail the order operation.
  void (async () => {
    const s = await settingsPromise
    const toCustomer = s.sendCustomerEmails ? mailOrder.customerEmail : null
    if (operation === 'create') {
      await sendMailSafe(payload, toCustomer, customerReceived(o, s, mailOrder))
      await sendMailSafe(payload, s.notificationEmail, shopNotification(o, s, mailOrder))
      return
    }
    if (doc.status === 'accepted') await sendMailSafe(payload, toCustomer, customerAccepted(o, s, mailOrder))
    if (doc.status === 'rejected' || doc.status === 'cancelled')
      await sendMailSafe(payload, toCustomer, customerRejected(o, s, mailOrder))
    if (doc.status === 'ready' && doc.fulfillment === 'pickup')
      await sendMailSafe(payload, toCustomer, customerReady(o, s, mailOrder))
  })().catch((err) => payload.logger.error({ err }, '[ordering] mail dispatch failed'))

  return order
}
