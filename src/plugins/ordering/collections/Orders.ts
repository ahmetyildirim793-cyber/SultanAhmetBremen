import type { CollectionConfig } from 'payload'
import type { ResolvedOrderingOptions } from '../types'
import { FULFILLMENT_LABELS, STATUS_LABELS } from '../labels'
import { orderAfterChange, orderBeforeChange } from '../hooks/orderHooks'

const statusOptions = Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }))
const isDelivery = (data: any) => data?.fulfillment === 'delivery'

export const createOrders = (o: ResolvedOrderingOptions): CollectionConfig => ({
  slug: o.slugs.orders,
  labels: { singular: 'Bestellung', plural: 'Bestellungen' },
  defaultSort: '-createdAt',
  admin: {
    group: o.adminGroup,
    useAsTitle: 'orderNumber',
    defaultColumns: ['orderNumber', 'status', 'fulfillment', 'customerName', 'total', 'createdAt'],
    listSearchableFields: ['orderNumber', 'customerName', 'customerPhone', 'customerEmail'],
    description: 'Laufende Bestellungen bearbeitest du am besten im Bestell-Board.',
    pagination: { defaultLimit: 50 },
  },
  access: {
    // Orders are only created through the checkout endpoint (server-side pricing).
    create: () => false,
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
  },
  hooks: {
    beforeChange: [orderBeforeChange],
    afterChange: [orderAfterChange],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'orderNumber', type: 'text', label: 'Bestellnummer', index: true, admin: { readOnly: true, width: '33%' } },
        {
          name: 'fulfillment',
          type: 'select',
          label: 'Art',
          required: true,
          options: Object.entries(FULFILLMENT_LABELS).map(([value, label]) => ({ value, label })),
          admin: { readOnly: true, width: '33%' },
        },
        {
          name: 'paymentMethod',
          type: 'select',
          label: 'Zahlung',
          defaultValue: 'cash',
          options: [{ value: 'cash', label: 'Bar' }],
          admin: { readOnly: true, width: '34%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'customerName', type: 'text', label: 'Name', required: true, admin: { width: '33%' } },
        { name: 'customerPhone', type: 'text', label: 'Telefon', required: true, admin: { width: '33%' } },
        { name: 'customerEmail', type: 'email', label: 'E-Mail', admin: { width: '34%' } },
      ],
    },
    {
      name: 'deliveryAddress',
      type: 'group',
      label: 'Lieferadresse',
      admin: { condition: isDelivery },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'street', type: 'text', label: 'Straße & Nr.', admin: { width: '50%' } },
            { name: 'zip', type: 'text', label: 'PLZ', admin: { width: '20%' } },
            { name: 'city', type: 'text', label: 'Ort', admin: { width: '30%' } },
          ],
        },
        { name: 'details', type: 'text', label: 'Etage / Klingel / Hinweis' },
      ],
    },
    { name: 'customerNote', type: 'textarea', label: 'Anmerkung des Kunden', admin: { readOnly: true } },
    {
      name: 'items',
      type: 'array',
      label: 'Artikel',
      labels: { singular: 'Artikel', plural: 'Artikel' },
      admin: { readOnly: true },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'quantity', type: 'number', label: 'Menge', required: true, admin: { width: '12%' } },
            { name: 'name', type: 'text', label: 'Artikel', required: true, admin: { width: '33%' } },
            { name: 'variant', type: 'text', label: 'Variante', admin: { width: '18%' } },
            { name: 'choice', type: 'text', label: 'Sorte', admin: { width: '17%' } },
            { name: 'lineTotal', type: 'number', label: 'Summe €', required: true, admin: { width: '20%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'unitPrice', type: 'number', label: 'Einzelpreis €', required: true, admin: { width: '20%' } },
            { name: 'note', type: 'text', label: 'Hinweis', admin: { width: '50%' } },
            { name: 'product', type: 'relationship', relationTo: o.productsCollection as any, label: 'Produkt', admin: { width: '30%' } },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'subtotal', type: 'number', label: 'Zwischensumme €', required: true, admin: { readOnly: true, width: '33%' } },
        { name: 'deliveryFee', type: 'number', label: 'Liefergebühr €', defaultValue: 0, admin: { readOnly: true, width: '33%' } },
        { name: 'total', type: 'number', label: 'Gesamt €', required: true, admin: { readOnly: true, width: '34%' } },
      ],
    },

    // ---- sidebar ----
    {
      name: 'status',
      type: 'select',
      label: 'Status',
      required: true,
      defaultValue: 'new',
      index: true,
      options: statusOptions,
      admin: { position: 'sidebar' },
    },
    {
      name: 'requestedFor',
      type: 'date',
      label: 'Wunschzeit',
      admin: {
        position: 'sidebar',
        readOnly: true,
        description: 'Leer = so schnell wie möglich',
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM. HH:mm' },
      },
    },
    {
      name: 'estimatedReadyAt',
      type: 'date',
      label: 'Zugesagte Zeit',
      admin: {
        position: 'sidebar',
        description: 'Fertig zur Abholung bzw. Lieferung um',
        date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM. HH:mm' },
      },
    },
    {
      name: 'rejectionReason',
      type: 'text',
      label: 'Grund der Ablehnung',
      admin: { position: 'sidebar', condition: (d) => d?.status === 'rejected' || d?.status === 'cancelled' },
    },
    { name: 'publicToken', type: 'text', index: true, unique: true, admin: { hidden: true } },
    {
      name: 'statusHistory',
      type: 'array',
      label: 'Verlauf',
      admin: { position: 'sidebar', readOnly: true, initCollapsed: true },
      fields: [
        { name: 'status', type: 'select', options: statusOptions, required: true },
        { name: 'at', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayAndTime' } } },
        { name: 'by', type: 'text' },
      ],
    },
  ],
})
