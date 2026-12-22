/**
 * All customer- and staff-facing wording of the plugin in one place,
 * so it can be translated or re-worded per client.
 */
import type { FulfillmentType, OrderStatus } from './types'

export const STATUS_LABELS: Record<OrderStatus, string> = {
  new: 'Neu',
  accepted: 'In Zubereitung',
  ready: 'Abholbereit',
  out_for_delivery: 'Unterwegs',
  completed: 'Abgeschlossen',
  rejected: 'Abgelehnt',
  cancelled: 'Storniert',
}

/** Wording for customers (status page, emails) */
export const STATUS_CUSTOMER: Record<OrderStatus, string> = {
  new: 'Bestellung eingegangen – wird gleich bestätigt',
  accepted: 'Bestätigt – wird zubereitet',
  ready: 'Fertig – kann abgeholt werden',
  out_for_delivery: 'Ist unterwegs zu dir',
  completed: 'Abgeschlossen – guten Appetit!',
  rejected: 'Leider abgelehnt',
  cancelled: 'Storniert',
}

export const FULFILLMENT_LABELS: Record<FulfillmentType, string> = {
  pickup: 'Abholung',
  delivery: 'Lieferung',
}

export const REJECTION_REASONS = [
  'Wir sind gerade ausgelastet',
  'Artikel ausverkauft',
  'Adresse außerhalb des Liefergebiets',
  'Wir konnten dich telefonisch nicht erreichen',
  'Kurzfristig geschlossen',
]

export const WEEKDAY_OPTIONS = [
  { label: 'Montag', value: 'mon' },
  { label: 'Dienstag', value: 'tue' },
  { label: 'Mittwoch', value: 'wed' },
  { label: 'Donnerstag', value: 'thu' },
  { label: 'Freitag', value: 'fri' },
  { label: 'Samstag', value: 'sat' },
  { label: 'Sonntag', value: 'sun' },
]
