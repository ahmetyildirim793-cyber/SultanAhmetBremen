import type { ArrayField } from 'payload'
import { WEEKDAY_OPTIONS } from '../labels'

const TIME = /^([01]?\d|2[0-3]):[0-5]\d$/

export const hoursField = (name: string, label: string, description: string): ArrayField => ({
  name,
  type: 'array',
  label,
  labels: { singular: 'Zeitraum', plural: 'Zeiträume' },
  admin: { description, initCollapsed: false },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'days',
          type: 'select',
          hasMany: true,
          required: true,
          label: 'Tage',
          options: WEEKDAY_OPTIONS,
          admin: { width: '50%' },
        },
        {
          name: 'open',
          type: 'text',
          required: true,
          label: 'Von',
          admin: { width: '25%', placeholder: '11:00' },
          validate: (v: unknown) => (typeof v === 'string' && TIME.test(v) ? true : 'Format HH:MM, z. B. 11:00'),
        },
        {
          name: 'close',
          type: 'text',
          required: true,
          label: 'Bis',
          admin: { width: '25%', placeholder: '22:00', description: 'Über Mitternacht möglich, z. B. 01:00' },
          validate: (v: unknown) => (typeof v === 'string' && TIME.test(v) ? true : 'Format HH:MM, z. B. 22:00'),
        },
      ],
    },
  ],
})
