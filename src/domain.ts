export const languages = { ar: 'العربية', fr: 'Français', en: 'English' }
export type Lang = keyof typeof languages
type LocalText = Record<Lang, string>
export const business = {
  phone: '212693401444',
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
export const categories = ['televisions', 'motherboards'] as const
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
export const whatsapp = (message: string) =>
  'https://wa.me/' + business.phone + '?text=' + encodeURIComponent(message)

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
export function today() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: business.zone }).format(new Date())
}
export const fields = ['name', 'phone', 'city', 'brand', 'model', 'problem', 'date', 'extra'] as const
export type Field = (typeof fields)[number]
export type RequestData = Record<Field, string>
export const optional = (key: Field) => key === 'model' || key === 'extra'
export function validate(data: RequestData, now = today()) {
  const issues: Partial<Record<Field, 'required' | 'badPhone' | 'badDate' | 'friday'>> = {}
  for (const field of fields) {
    if (!optional(field) && !data[field].trim()) issues[field] = 'required'
  }
  const phone = data.phone
    .replace(/[٠-٩]/g, (c) => String(c.charCodeAt(0) - 1632))
    .replace(/[\s().-]/g, '')
  if (!issues.phone && !/^(?:0[5-7]\d{8}|(?:\+|00)212[5-7]\d{8}|\+(?!212)[1-9]\d{7,14})$/.test(phone))
    issues.phone = 'badPhone'
  if (!issues.date) {
    const date = new Date(data.date + 'T00:00:00Z')
    if (isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== data.date || data.date < now)
      issues.date = 'badDate'
    else if (date.getUTCDay() === 5) issues.date = 'friday'
  }
  return issues
}
export function bookingMessage(data: RequestData, copy: Record<Field | 'bookingIntro', string>) {
  return [
    copy.bookingIntro,
    ...fields.filter((f) => data[f].trim()).map((f) => copy[f] + ': ' + data[f].trim()),
  ].join('\n')
}
