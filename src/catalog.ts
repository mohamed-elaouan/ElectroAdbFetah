import type { Product } from './domain'
import inventory from './products.json'
import demos from './sample-tvs.json'

export const items: Product[] = inventory as Product[]
export const examples: Product[] = demos.map(({ slug, brand, inches, resolution, priceMAD, image }) => ({
  slug,
  brand,
  priceMAD,
  category: 'televisions',
  example: true,
  available: null,
  source: 'demo',
  reference: slug.toUpperCase(),
  added: '2026-12-27',
  images: [image],
  name: {
    ar: 'تلفاز ' + brand + ' ' + inches + ' بوصة',
    fr: 'Téléviseur ' + brand + ' ' + inches + ' pouces',
    en: brand + ' ' + inches + '-inch TV',
  },
  description: {
    ar: 'مثال توضيحي بسعر افتراضي. تواصل معنا للتحقق من الموديلات المتوفرة وأسعارها الفعلية.',
    fr: 'Exemple à prix fictif. Contactez-nous pour connaître les modèles disponibles et leurs prix réels.',
    en: 'This TV and its price are examples. Contact us for current models, prices and availability.',
  },
  specifications: [
    {
      label: { ar: 'حجم الشاشة', fr: 'Diagonale', en: 'Screen size' },
      value: { ar: inches + ' بوصة', fr: inches + ' pouces', en: inches + ' inches' },
    },
    {
      label: { ar: 'الدقة', fr: 'Résolution', en: 'Resolution' },
      value: { ar: resolution, fr: resolution, en: resolution },
    },
  ],
}))
export const catalog = [...items, ...examples]
export const brands = [...new Set(catalog.map((p) => p.brand))].sort()
