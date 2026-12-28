import type { Product } from './domain'
import inventory from './products.json'
import demos from './sample-tvs.json'
import demoBoards from './sample-boards.json'

export const items: Product[] = inventory as Product[]

export const exampleBoards: Product[] = demoBoards.map(
  ({ slug, brand, reference, series, sizes, priceMAD, image }) => ({
    slug,
    brand,
    reference,
    priceMAD,
    category: 'motherboards',
    example: true,
    available: null,
    source: 'demo',
    added: '2026-12-28',
    images: [image],
    name: {
      ar: 'لوحة أم ' + brand + ' ' + reference,
      fr: 'Carte mère ' + brand + ' ' + reference,
      en: brand + ' Motherboard ' + reference,
    },
    description: {
      ar: 'مثال توضيحي للوحة أم ' + brand + ' بسعر افتراضي. أرسل موديل تلفازك وصورة اللوحة الأصلية عبر واتساب للتحقق من التوافق والتوفر والسعر الفعلي.',
      fr: 'Exemple de carte mère ' + brand + ' à prix indicatif. Envoyez le modèle du téléviseur et une photo de la carte d’origine sur WhatsApp pour confirmer la compatibilité, le stock et le prix réel.',
      en: 'Example ' + brand + ' TV motherboard with illustrative pricing. Send your TV model and a photo of the original board on WhatsApp to confirm compatibility, stock and actual price.',
    },
    specifications: [
      {
        label: { ar: 'المرجع', fr: 'Référence', en: 'Reference' },
        value: { ar: reference, fr: reference, en: reference },
      },
      {
        label: { ar: 'سلاسل شائعة', fr: 'Séries courantes', en: 'Common series' },
        value: { ar: series, fr: series, en: series },
      },
      {
        label: { ar: 'أحجام الشاشة', fr: 'Tailles d’écran', en: 'Screen sizes' },
        value: { ar: sizes, fr: sizes, en: sizes },
      },
    ],
  }),
)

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
    ar: 'مثال توضيحي بسعر افتراضي. تتوفر أجهزة التلفاز لدينا جديدة أو مستعملة حسب المخزون. تواصل معنا للتحقق من الموديلات المتوفرة وحالتها وأسعارها الفعلية.',
    fr: 'Exemple à prix fictif. Nos téléviseurs peuvent être neufs ou d’occasion selon le stock. Contactez-nous pour connaître les modèles disponibles, leur état et leurs prix réels.',
    en: 'This TV and its price are examples. Our TVs are available new or used depending on stock. Contact us for current models, condition and actual prices.',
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
    {
      label: { ar: 'الحالة', fr: 'État', en: 'Condition' },
      value: { ar: 'جديد أو مستعمل', fr: 'Neuf ou d’occasion', en: 'New or used' },
    },
  ],
}))

export const catalog = [...items, ...exampleBoards, ...examples]
export const brands = [...new Set(catalog.map((p) => p.brand))].sort()
