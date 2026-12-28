import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { catalog } from './catalog'
import type { CartLine } from './domain'

interface Entry {
  slug: string
  quantity: number
}

interface CartContextValue {
  lines: CartLine[]
  count: number
  add: (slug: string, quantity?: number) => void
  setQuantity: (slug: string, quantity: number) => void
  remove: (slug: string) => void
  clear: () => void
}

const STORAGE_KEY = 'eaf-cart'
const CartContext = createContext<CartContextValue | null>(null)
export const useCart = () => useContext(CartContext)!

function load(): Entry[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed.filter(
      (item): item is Entry =>
        item &&
        typeof item.slug === 'string' &&
        typeof item.quantity === 'number' &&
        Number.isFinite(item.quantity) &&
        item.quantity >= 1,
    )
  } catch {
    return []
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<Entry[]>(load)

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
    } catch {
      /* Storage is optional. */
    }
  }, [entries])

  const lines: CartLine[] = entries
    .map((entry) => {
      const product = catalog.find((p) => p.slug === entry.slug)
      return product ? { product, quantity: entry.quantity } : null
    })
    .filter((line): line is CartLine => line !== null)

  const count = lines.reduce((sum, l) => sum + l.quantity, 0)

  function add(slug: string, quantity = 1) {
    const qty = Math.max(1, Math.trunc(quantity) || 1)
    setEntries((prev) => {
      const existing = prev.find((e) => e.slug === slug)
      if (existing) {
        return prev.map((e) => (e.slug === slug ? { ...e, quantity: e.quantity + qty } : e))
      }
      return [...prev, { slug, quantity: qty }]
    })
  }

  function setQuantity(slug: string, quantity: number) {
    const qty = Math.max(1, Math.trunc(quantity) || 1)
    setEntries((prev) => prev.map((e) => (e.slug === slug ? { ...e, quantity: qty } : e)))
  }

  function remove(slug: string) {
    setEntries((prev) => prev.filter((e) => e.slug !== slug))
  }

  function clear() {
    setEntries([])
  }

  return (
    <CartContext.Provider value={{ lines, count, add, setQuantity, remove, clear }}>
      {children}
    </CartContext.Provider>
  )
}
