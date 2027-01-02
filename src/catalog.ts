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
      ar: 'مثال توضيحي للوحة أم ' + brand + ' مستعملة ومفحوصة. أرسل موديل تلفازك وصورة اللوحة الأصلية عبر واتساب للتحقق من التوافق والتوفر.',
      fr: 'Exemple de carte mère ' + brand + ' d’occasion vérifiée. Envoyez le modèle du téléviseur et une photo de la carte d’origine sur WhatsApp pour confirmer la compatibilité et la disponibilité.',
      en: 'Example tested used ' + brand + ' TV motherboard. Send your TV model and a photo of the original board on WhatsApp to confirm compatibility and availability.',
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
      {
        label: { ar: 'الحالة', fr: 'État', en: 'Condition' },
        value: { ar: 'مستعمل ومفحوص', fr: 'Occasion vérifiée', en: 'Used & tested' },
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
    ar: 'مثال توضيحي لتلفاز مستعمل ومفحوص في ورشتنا. لا نبيع منتجات جديدة. تواصل معنا عبر واتساب للتحقق من الموديلات المتوفرة حالياً.',
    fr: 'Exemple de téléviseur d’occasion vérifié dans notre atelier. Nous ne vendons pas de produits neufs. Contactez-nous sur WhatsApp pour connaître les modèles disponibles.',
    en: 'Example used TV tested in our workshop. We do not sell new products. Contact us on WhatsApp to check currently available models.',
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
      value: { ar: 'مستعمل ومفحوص', fr: 'Occasion vérifiée', en: 'Used & tested' },
    },
  ],
}))

export const catalog = [...items, ...exampleBoards, ...examples]
export const brands = [...new Set(catalog.map((p) => p.brand))].sort()
