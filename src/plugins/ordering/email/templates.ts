/**
 * Transactional e-mails (table-based HTML with inline styles for mail clients).
 */
import { FULFILLMENT_LABELS } from '../labels'
import type { OrderSettings } from '../lib/settings'
import type { ResolvedOrderingOptions } from '../types'

export type MailOrder = {
  orderNumber: string
  fulfillment: 'pickup' | 'delivery'
  status: string
  customerName: string
  customerPhone: string
  customerEmail?: string | null
  deliveryAddress?: { street?: string | null; zip?: string | null; city?: string | null; details?: string | null } | null
  customerNote?: string | null
  items: { quantity: number; name: string; variant?: string | null; choice?: string | null; note?: string | null; lineTotal: number }[]
  subtotal: number
  deliveryFee?: number | null
  total: number
  requestedFor?: string | null
  estimatedReadyAt?: string | null
  rejectionReason?: string | null
  publicToken?: string | null
  createdAt?: string
}

export type Mail = { subject: string; html: string; text: string }

const esc = (s: unknown) =>
  String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

function fmt(o: ResolvedOrderingOptions) {
  const money = new Intl.NumberFormat(o.locale, { style: 'currency', currency: o.currency })
  const time = new Intl.DateTimeFormat(o.locale, { timeZone: o.timezone, hour: '2-digit', minute: '2-digit' })
  const day = new Intl.DateTimeFormat(o.locale, { timeZone: o.timezone, weekday: 'long', day: '2-digit', month: '2-digit' })
  return {
    money: (n: number | null | undefined) => money.format(n || 0),
    time: (iso?: string | null) => (iso ? time.format(new Date(iso)) : ''),
    day: (iso?: string | null) => (iso ? day.format(new Date(iso)) : ''),
  }
}

export const statusUrl = (o: ResolvedOrderingOptions, token?: string | null) =>
  token ? `${o.siteUrl}${o.statusPath(token)}` : o.siteUrl

function layout(o: ResolvedOrderingOptions, s: OrderSettings, title: string, body: string): string {
  const a = o.accentColor
  return `<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(title)}</title></head>
<body style="margin:0;padding:0;background:#f4efe8;font-family:Helvetica,Arial,sans-serif;color:#221d1b">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4efe8;padding:24px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:12px;overflow:hidden">
<tr><td style="background:${a};padding:20px 28px;color:#fff;font-size:20px;font-weight:bold">${esc(s.shopName)}</td></tr>
<tr><td style="padding:28px">${body}</td></tr>
<tr><td style="padding:18px 28px;background:#faf6f0;font-size:12px;line-height:1.6;color:#6b625c">
${esc(s.shop.name)}${s.shop.address ? ' · ' + esc(s.shop.address) : ''}${s.shop.phone ? '<br>Telefon: ' + esc(s.shop.phone) : ''}
</td></tr></table></td></tr></table></body></html>`
}

function itemsTable(o: ResolvedOrderingOptions, order: MailOrder): string {
  const f = fmt(o)
  const rows = order.items
    .map((i) => {
      const meta = [i.variant, i.choice].filter(Boolean).join(' · ')
      return `<tr><td style="padding:6px 0;vertical-align:top;width:34px;font-weight:bold">${i.quantity}×</td>
<td style="padding:6px 0;vertical-align:top">${esc(i.name)}${meta ? `<div style="font-size:13px;color:#6b625c">${esc(meta)}</div>` : ''}${i.note ? `<div style="font-size:13px;color:#6b625c">„${esc(i.note)}“</div>` : ''}</td>
<td style="padding:6px 0;vertical-align:top;text-align:right;white-space:nowrap">${f.money(i.lineTotal)}</td></tr>`
    })
    .join('')
  const fee =
    order.fulfillment === 'delivery'
      ? `<tr><td></td><td style="padding:4px 0;color:#6b625c">Liefergebühr</td><td style="padding:4px 0;text-align:right;color:#6b625c">${f.money(order.deliveryFee)}</td></tr>`
      : ''
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="font-size:15px;border-top:1px solid #eee1cd;margin-top:16px">${rows}
<tr><td colspan="3" style="border-top:1px solid #eee1cd;padding-top:4px"></td></tr>${fee}
<tr><td></td><td style="padding:6px 0;font-weight:bold">Gesamt (bar)</td><td style="padding:6px 0;text-align:right;font-weight:bold">${f.money(order.total)}</td></tr></table>`
}

function button(o: ResolvedOrderingOptions, href: string, label: string) {
  return `<p style="margin:24px 0 8px"><a href="${esc(href)}" style="display:inline-block;background:${o.accentColor};color:#fff;text-decoration:none;padding:12px 20px;border-radius:8px;font-weight:bold">${esc(label)}</a></p>`
}

function whereWhen(o: ResolvedOrderingOptions, s: OrderSettings, order: MailOrder) {
  const f = fmt(o)
  const when = order.estimatedReadyAt
    ? `${order.fulfillment === 'delivery' ? 'Voraussichtliche Lieferung' : 'Abholbereit'}: <b>${f.time(order.estimatedReadyAt)} Uhr</b>`
    : order.requestedFor
      ? `Wunschzeit: <b>${f.day(order.requestedFor)}, ${f.time(order.requestedFor)} Uhr</b>`
      : 'Wunschzeit: <b>so schnell wie möglich</b>'
  const where =
    order.fulfillment === 'delivery' && order.deliveryAddress
      ? `Lieferadresse: ${esc(order.deliveryAddress.street)}, ${esc(order.deliveryAddress.zip)} ${esc(order.deliveryAddress.city || '')}${order.deliveryAddress.details ? ` (${esc(order.deliveryAddress.details)})` : ''}`
      : `Abholung bei: ${esc(s.shop.address || s.shop.name)}`
  return `<p style="margin:0 0 6px;font-size:15px">${FULFILLMENT_LABELS[order.fulfillment]} · ${when}</p><p style="margin:0;font-size:15px;color:#6b625c">${where}</p>`
}

export function customerReceived(o: ResolvedOrderingOptions, s: OrderSettings, order: MailOrder): Mail {
  const subject = `Deine Bestellung ${order.orderNumber} bei ${s.shopName} ist eingegangen`
  const body = `<h1 style="margin:0 0 12px;font-size:22px">Danke, ${esc(order.customerName.split(' ')[0])}!</h1>
<p style="margin:0 0 16px;font-size:15px;line-height:1.6">Deine Bestellung <b>${esc(order.orderNumber)}</b> ist bei uns eingegangen. Wir prüfen sie und bestätigen dir gleich die Uhrzeit – per E-Mail und auf der Statusseite.</p>
${whereWhen(o, s, order)}${itemsTable(o, order)}
${button(o, statusUrl(o, order.publicToken), 'Status live verfolgen')}
<p style="font-size:13px;color:#6b625c;margin:12px 0 0">Bezahlt wird bar bei ${order.fulfillment === 'delivery' ? 'Lieferung' : 'Abholung'}. Fragen oder Änderungen? Ruf uns an${s.shop.phone ? `: ${esc(s.shop.phone)}` : ''}.</p>`
  return { subject, html: layout(o, s, subject, body), text: plain(o, s, order, 'Deine Bestellung ist eingegangen und wird gleich bestätigt.') }
}

export function customerAccepted(o: ResolvedOrderingOptions, s: OrderSettings, order: MailOrder): Mail {
  const f = fmt(o)
  const t = f.time(order.estimatedReadyAt)
  const headline = order.fulfillment === 'delivery' ? `Wir liefern gegen ${t} Uhr` : `Abholbereit um ${t} Uhr`
  const subject = `Bestätigt: ${headline} – Bestellung ${order.orderNumber}`
  const body = `<h1 style="margin:0 0 12px;font-size:22px">${esc(headline)}</h1>
<p style="margin:0 0 16px;font-size:15px;line-height:1.6">Deine Bestellung <b>${esc(order.orderNumber)}</b> ist bestätigt und wird jetzt zubereitet.</p>
${whereWhen(o, s, order)}${itemsTable(o, order)}${button(o, statusUrl(o, order.publicToken), 'Status ansehen')}`
  return { subject, html: layout(o, s, subject, body), text: plain(o, s, order, headline) }
}

export function customerRejected(o: ResolvedOrderingOptions, s: OrderSettings, order: MailOrder): Mail {
  const cancelled = order.status === 'cancelled'
  const subject = `${cancelled ? 'Storniert' : 'Leider abgelehnt'}: Bestellung ${order.orderNumber}`
  const body = `<h1 style="margin:0 0 12px;font-size:22px">${cancelled ? 'Deine Bestellung wurde storniert' : 'Das hat leider nicht geklappt'}</h1>
<p style="margin:0 0 12px;font-size:15px;line-height:1.6">Deine Bestellung <b>${esc(order.orderNumber)}</b> können wir ${cancelled ? 'nicht mehr ausführen' : 'leider nicht annehmen'}.${order.rejectionReason ? ` Grund: ${esc(order.rejectionReason)}.` : ''}</p>
<p style="margin:0;font-size:15px;line-height:1.6">Es entstehen dir keine Kosten. ${s.shop.phone ? `Ruf uns gern an: <b>${esc(s.shop.phone)}</b>` : ''}</p>`
  return { subject, html: layout(o, s, subject, body), text: plain(o, s, order, subject) }
}

export function customerReady(o: ResolvedOrderingOptions, s: OrderSettings, order: MailOrder): Mail {
  const subject = `Fertig zur Abholung – Bestellung ${order.orderNumber}`
  const body = `<h1 style="margin:0 0 12px;font-size:22px">Deine Bestellung ist fertig!</h1>
<p style="margin:0 0 12px;font-size:15px;line-height:1.6">Bestellung <b>${esc(order.orderNumber)}</b> wartet auf dich. Bitte <b>${fmt(o).money(order.total)}</b> bar bereithalten.</p>
${s.pickup.instructions ? `<p style="font-size:15px;color:#6b625c">${esc(s.pickup.instructions)}</p>` : ''}`
  return { subject, html: layout(o, s, subject, body), text: plain(o, s, order, subject) }
}

export function shopNotification(o: ResolvedOrderingOptions, s: OrderSettings, order: MailOrder): Mail {
  const f = fmt(o)
  const subject = `Neue Bestellung ${order.orderNumber} · ${FULFILLMENT_LABELS[order.fulfillment]} · ${f.money(order.total)}`
  const board = `${o.siteUrl}/admin${o.boardPath}`
  const body = `<h1 style="margin:0 0 12px;font-size:22px">Neue Bestellung ${esc(order.orderNumber)}</h1>
<p style="margin:0 0 12px;font-size:15px">${esc(order.customerName)} · <a href="tel:${esc(order.customerPhone.replace(/[^\d+]/g, ''))}">${esc(order.customerPhone)}</a></p>
${whereWhen(o, s, order)}${order.customerNote ? `<p style="font-size:15px;background:#fff6e5;padding:10px;border-radius:6px">„${esc(order.customerNote)}“</p>` : ''}
${itemsTable(o, order)}${button(o, board, 'Im Bestell-Board öffnen')}`
  return { subject, html: layout(o, s, subject, body), text: plain(o, s, order, subject) }
}

function plain(o: ResolvedOrderingOptions, s: OrderSettings, order: MailOrder, intro: string) {
  const f = fmt(o)
  const lines = order.items.map(
    (i) => `${i.quantity}x ${i.name}${i.variant ? ` (${i.variant})` : ''}${i.choice ? ` – ${i.choice}` : ''}  ${f.money(i.lineTotal)}`,
  )
  return [
    s.shopName,
    '',
    intro,
    `Bestellung ${order.orderNumber} · ${FULFILLMENT_LABELS[order.fulfillment]}`,
    '',
    ...lines,
    order.fulfillment === 'delivery' ? `Liefergebühr ${f.money(order.deliveryFee)}` : '',
    `Gesamt (bar): ${f.money(order.total)}`,
    '',
    `Status: ${statusUrl(o, order.publicToken)}`,
    s.shop.phone ? `Telefon: ${s.shop.phone}` : '',
  ]
    .filter((l) => l !== undefined)
    .join('\n')
}
