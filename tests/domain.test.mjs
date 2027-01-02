import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { business, orderMessage, whatsapp, filterProducts, categories } from '../src/domain.ts'

const products = JSON.parse(readFileSync('src/products.json', 'utf8'))
const sampleBoards = JSON.parse(readFileSync('src/sample-boards.json', 'utf8'))
const sampleTvs = JSON.parse(readFileSync('src/sample-tvs.json', 'utf8'))

test('locale coverage, phone numbers, removal of prices/new-products/LGP/wholesale, and order draft encoding', () => {
  const read = (lang) => JSON.parse(readFileSync('src/locales/' + lang + '.json', 'utf8'))
  const forbiddenKeys = [
    'repair',
    'service',
    'book',
    'visitInfo',
    'repairIntro',
    'bookingIntro',
    'qVisit',
    'lgp',
    'lgpInfo',
    'latest',
    'newest',
    'sort',
    'asc',
    'desc',
    'examplePrice',
    'subtotal',
    'subtotalHint',
  ]
  assert.deepEqual(business.phones, [
    { phone: '212693401444', display: '+212 693 401 444' },
    { phone: '212668641129', display: '+212 668 641 129' },
  ])
  const sampleBoardProduct = {
    slug: sampleBoards[0].slug,
    category: 'motherboards',
    brand: sampleBoards[0].brand,
    reference: sampleBoards[0].reference,
    priceMAD: null,
    available: null,
    example: true,
    added: '2026-12-28',
    source: 'demo',
    images: [sampleBoards[0].image],
    name: {
      ar: 'لوحة أم ' + sampleBoards[0].brand + ' ' + sampleBoards[0].reference,
      fr: 'Carte mère ' + sampleBoards[0].brand + ' ' + sampleBoards[0].reference,
      en: sampleBoards[0].brand + ' Motherboard ' + sampleBoards[0].reference,
    },
    description: { ar: '', fr: '', en: '' },
  }
  for (const lang of ['ar', 'fr', 'en']) {
    const t = read(lang)
    assert.deepEqual(Object.keys(t).sort(), Object.keys(read('ar')).sort())
    assert.ok(Object.values(t).every((s) => s.trim()))
    for (const key of forbiddenKeys) assert.equal(Object.hasOwn(t, key), false)
    const serialized = JSON.stringify(t)
    assert.equal(serialized.includes('ElectroFetah'), false)
    assert.equal(serialized.includes('إلكترو فتاح'), false)
    assert.equal(serialized.includes('624404981'), false)
    assert.equal(/جملة|en gros|wholesale|\blgp\b|جديد أو مستعمل|neufs? ou d’occasion|new or used/i.test(serialized), false)

    const sampleLine = { product: sampleBoardProduct, quantity: 2 }
    const draft = orderMessage([sampleLine], 'Beni Mellal', '', lang, t)
    const url = new URL(whatsapp(draft))
    assert.equal(url.origin + url.pathname, 'https://wa.me/212693401444')
    assert.equal(url.searchParams.get('text'), draft)
    const altUrl = new URL(whatsapp(draft, business.phones[1].phone))
    assert.equal(altUrl.origin + altUrl.pathname, 'https://wa.me/212668641129')
    assert.ok(draft.includes(sampleBoards[0].reference))
    assert.ok(draft.includes('× 2'))
    assert.ok(draft.includes('Beni Mellal'))
    assert.equal(draft.includes(t.notes + ':'), false)
    assert.equal(draft.includes('MAD'), false)

    const withNotes = orderMessage([sampleLine], 'Casablanca', 'Urgent & fragile', lang, t)
    assert.ok(withNotes.includes(t.notes + ': Urgent & fragile'))
  }
})

test('catalog excludes LGP/backlight and omits all prices across TVs and motherboards', () => {
  assert.deepEqual([...categories], ['televisions', 'motherboards'])
  assert.equal(products.length, 0)
  assert.equal(sampleBoards.length, 6)
  assert.equal(sampleTvs.length, 12)
  assert.ok(sampleBoards.every((p) => p.priceMAD === null))
  assert.ok(sampleTvs.every((p) => p.priceMAD === null))
})

test('isolated search and filter fixtures', () => {
  const sample = {
    category: 'motherboards',
    brand: 'Fixture',
    name: { en: 'Board', fr: 'Carte mère', ar: 'اللوحة الأم' },
    reference: 'TEST-20',
    priceMAD: null,
    added: '2026-04-03',
  }
  const items = [
    sample,
    { ...sample, brand: 'Sample', reference: 'TEST-21', added: '2026-05-03' },
    { ...sample, reference: 'TEST-22', added: '2026-06-03' },
  ]
  const filter = (q) => filterProducts(items, new URLSearchParams(q), 'ar').map((p) => p.reference)
  assert.deepEqual(filter('q=carte+mere'), ['TEST-22', 'TEST-21', 'TEST-20'])
  assert.deepEqual(filter('q=لوحة&brand=Sample&category=motherboards'), ['TEST-21'])
  assert.deepEqual(filter('q=Test20'), ['TEST-20'])
  assert.deepEqual(filter('q=absent'), [])
})
