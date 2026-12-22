'use client'
/**
 * Storefront state: public ordering config + cart (persisted in localStorage).
 * Prices in the cart are for display only – the server recalculates everything.
 */
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import type { FulfillmentType, PublicOrderingConfig } from '../types'

export type CartProduct = {
  id: number | string
  name: string
  variants: { label?: string | null; price: number }[]
  choices: string[]
}

export type CartLine = {
  key: string
  productId: number | string
  name: string
  variantIndex: number
  variantLabel: string | null
  choice: string | null
  unitPrice: number
  quantity: number
  note: string | null
}

type Ctx = {
  config: PublicOrderingConfig | null
  active: boolean
  lines: CartLine[]
  count: number
  subtotal: number
  fulfillment: FulfillmentType
  setFulfillment: (f: FulfillmentType) => void
  add: (p: CartProduct, opts?: { variantIndex?: number; choice?: string | null; note?: string | null; quantity?: number }) => void
  setQuantity: (key: string, qty: number) => void
  remove: (key: string) => void
  clear: () => void
  drawerOpen: boolean
  openDrawer: () => void
  closeDrawer: () => void
  refreshConfig: () => Promise<PublicOrderingConfig | null>
  money: (n: number) => string
  lastAdded: number
}

const OrderingContext = createContext<Ctx | null>(null)
const STORAGE_KEY = 'ordering:cart:v1'
const MODE_KEY = 'ordering:mode:v1'
const MAX_AGE_MS = 12 * 3600_000

export function OrderingProvider({
  initialConfig,
  apiRoute = '/api',
  children,
}: {
  initialConfig: PublicOrderingConfig | null
  apiRoute?: string
  children: React.ReactNode
}) {
  const [config, setConfig] = useState(initialConfig)
  const [lines, setLines] = useState<CartLine[]>([])
  const [fulfillment, setFulfillmentState] = useState<FulfillmentType>('pickup')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [hydrated, setHydrated] = useState(false)
  const [lastAdded, setLastAdded] = useState(0)

  const active = Boolean(config?.enabled)

  // hydrate from storage
  useEffect(() => {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
      if (raw && Date.now() - raw.savedAt < MAX_AGE_MS && Array.isArray(raw.lines)) setLines(raw.lines)
      const mode = localStorage.getItem(MODE_KEY)
      if (mode === 'pickup' || mode === 'delivery') setFulfillmentState(mode)
    } catch {
      /* storage unavailable */
    }
    setHydrated(true)
  }, [])

  useEffect(() => {
    if (!hydrated) return
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ savedAt: Date.now(), lines }))
    } catch {
      /* ignore */
    }
  }, [lines, hydrated])

  // keep the selected mode valid for the current config
  useEffect(() => {
    if (!config) return
    if (!config[fulfillment].enabled) {
      const other: FulfillmentType = fulfillment === 'pickup' ? 'delivery' : 'pickup'
      if (config[other].enabled) setFulfillmentState(other)
    }
  }, [config, fulfillment])

  const setFulfillment = useCallback((f: FulfillmentType) => {
    setFulfillmentState(f)
    try {
      localStorage.setItem(MODE_KEY, f)
    } catch {
      /* ignore */
    }
  }, [])

  const add: Ctx['add'] = useCallback((p, opts = {}) => {
    const variantIndex = opts.variantIndex ?? 0
    const variant = p.variants[variantIndex]
    if (!variant) return
    const choice = opts.choice ?? null
    const note = opts.note?.trim() || null
    const key = [p.id, variantIndex, choice ?? '', note ?? ''].join('|')
    const qty = Math.max(1, opts.quantity ?? 1)
    setLines((prev) => {
      const existing = prev.find((l) => l.key === key)
      if (existing) return prev.map((l) => (l.key === key ? { ...l, quantity: Math.min(50, l.quantity + qty) } : l))
      return [
        ...prev,
        {
          key,
          productId: p.id,
          name: p.name,
          variantIndex,
          variantLabel: variant.label?.trim() || null,
          choice,
          unitPrice: variant.price,
          quantity: qty,
          note,
        },
      ]
    })
    setLastAdded(Date.now())
  }, [])

  const setQuantity = useCallback((key: string, qty: number) => {
    setLines((prev) => (qty <= 0 ? prev.filter((l) => l.key !== key) : prev.map((l) => (l.key === key ? { ...l, quantity: Math.min(50, qty) } : l))))
  }, [])
  const remove = useCallback((key: string) => setLines((prev) => prev.filter((l) => l.key !== key)), [])
  const clear = useCallback(() => setLines([]), [])

  const refreshConfig = useCallback(async () => {
    try {
      const res = await fetch(`${apiRoute}/ordering/config`, { cache: 'no-store' })
      if (!res.ok) return null
      const c: PublicOrderingConfig = await res.json()
      setConfig(c)
      return c
    } catch {
      return null
    }
  }, [apiRoute])

  const money = useMemo(() => {
    const f = new Intl.NumberFormat(config?.locale || 'de-DE', { style: 'currency', currency: config?.currency || 'EUR' })
    return (n: number) => f.format(n)
  }, [config?.locale, config?.currency])

  const value = useMemo<Ctx>(() => {
    const count = lines.reduce((n, l) => n + l.quantity, 0)
    const subtotal = lines.reduce((n, l) => n + Math.round(l.unitPrice * 100) * l.quantity, 0) / 100
    return {
      config,
      active,
      lines,
      count,
      subtotal,
      fulfillment,
      setFulfillment,
      add,
      setQuantity,
      remove,
      clear,
      drawerOpen,
      openDrawer: () => {
        setDrawerOpen(true)
        void refreshConfig()
      },
      closeDrawer: () => setDrawerOpen(false),
      refreshConfig,
      money,
      lastAdded,
    }
  }, [config, active, lines, fulfillment, setFulfillment, add, setQuantity, remove, clear, drawerOpen, refreshConfig, money, lastAdded])

  return <OrderingContext.Provider value={value}>{children}</OrderingContext.Provider>
}

export function useOrdering(): Ctx {
  const ctx = useContext(OrderingContext)
  if (!ctx) throw new Error('useOrdering must be used inside <OrderingProvider>')
  return ctx
}

/** Like useOrdering, but returns null outside a provider (for optional UI). */
export const useOrderingOptional = () => useContext(OrderingContext)
