export const languages = { ar: 'العربية', fr: 'Français', en: 'English' }
export type Lang = keyof typeof languages
type LocalText = Record<Lang, string>
export const business = {
  phone: '212693401444',
  phones: [
    { phone: '212693401444', display: '+212 693 401 444' },
    { phone: '212624404981', display: '+212 624 404 981' },
  ],
  map: 'https://maps.app.goo.gl/rqGY6bpxyzchVYwA9',
  coordinates: '32.3384113,-6.3552824',
  display: '+212 693 401 444',
  hours: '09:00–20:00',
  zone: 'Africa/Casablanca',
  address: {
    ar: 'شارع البارودي، بني ملال، المغرب',
    fr: 'Rue Al Baroudi, Béni Mellal, Maroc',
    en: 'Rue Al Baroudi, Beni Mellal, Morocco',
  },
}
export const categories = ['televisions', 'motherboards', 'lgp'] as const
export interface Product {
  example?: boolean
  slug: string
  category: (typeof categories)[number]
  name: LocalText
  description: LocalText
  brand: string
  reference: string
  priceMAD: number | null
  available: boolean | null
  images: [string, ...string[]]
  specifications?: { label: LocalText; value: LocalText }[]
  featured?: boolean
  added: string
  source: string
}
export const whatsapp = (message: string, phone = business.phone) =>
  'https://wa.me/' + phone + '?text=' + encodeURIComponent(message)

export const formatMAD = (amount: number, lang: Lang) =>
  new Intl.NumberFormat(lang + '-MA', {
    style: 'currency',
    currency: 'MAD',
    minimumFractionDigits: 0,
  }).format(amount)

const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{M}|[\s./_-]/gu, '')

export function filterProducts(items: Product[], params: URLSearchParams, lang: Lang) {
  const q = normalize(params.get('q') || '')
  const brand = params.get('brand'),
    category = params.get('category'),
    sort = params.get('sort')
  return items
    .filter(
      (p) =>
        (!brand || p.brand === brand) &&
        (!category || p.category === category) &&
        [
          p.brand,
          p.reference,
          ...(p.specifications?.flatMap((s) => Object.values(s.value)) || []),
          ...Object.values(p.name),
          p.name[lang] + ' ' + p.brand + ' ' + p.reference,
        ].some((field) => normalize(field).includes(q)),
    )
    .sort((a, b) => {
      if (sort !== 'asc' && sort !== 'desc') return b.added.localeCompare(a.added)
      if (a.priceMAD === null || b.priceMAD === null)
        return Number(a.priceMAD === null) - Number(b.priceMAD === null)
      return (a.priceMAD - b.priceMAD) * (sort === 'asc' ? 1 : -1)
    })
}

export interface CartLine {
  product: Product
  quantity: number
}

export function orderMessage(
  lines: CartLine[],
  city: string,
  notes: string,
  lang: Lang,
  copy: {
    orderIntro: string
    reference: string
    quantity: string
    city: string
    notes: string
    subtotal: string
  },
) {
  const itemsText = lines.map(({ product, quantity }) => {
    const parts = [
      '- ' + product.name[lang],
      '(' + copy.reference + ': ' + product.reference + ')',
      '× ' + quantity,
    ]
    if (product.priceMAD !== null && !product.example) {
      parts.push('— ' + formatMAD(product.priceMAD * quantity, lang))
    }
    return parts.join(' ')
  })
  const priced = lines.filter((l) => l.product.priceMAD !== null && !l.product.example)
  const total = priced.reduce((sum, l) => sum + (l.product.priceMAD || 0) * l.quantity, 0)
  return [
    copy.orderIntro,
    ...itemsText,
    total > 0 && copy.subtotal + ': ' + formatMAD(total, lang),
    city.trim() && copy.city + ': ' + city.trim(),
    notes.trim() && copy.notes + ': ' + notes.trim(),
  ]
    .filter(Boolean)
    .join('\n')
}
