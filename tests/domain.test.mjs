import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { business, orderMessage, whatsapp, filterProducts, categories } from '../src/domain.ts'

const products = JSON.parse(readFileSync('src/products.json', 'utf8'))
const sampleBoards = JSON.parse(readFileSync('src/sample-boards.json', 'utf8'))
const sampleTvs = JSON.parse(readFileSync('src/sample-tvs.json', 'utf8'))

test('locale coverage, rename, removal of home-repair/wholesale/LGP keys, and order draft encoding', () => {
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
  ]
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
    assert.equal(/جملة|en gros|wholesale|\blgp\b/i.test(serialized), false)

    const sampleLine = { product: sampleBoardProduct, quantity: 2 }
    const draft = orderMessage([sampleLine], 'Beni Mellal', '', lang, t)
    const url = new URL(whatsapp(draft))
    assert.equal(url.origin + url.pathname, 'https://wa.me/212693401444')
    assert.equal(url.searchParams.get('text'), draft)
    const altUrl = new URL(whatsapp(draft, business.phones[1].phone))
    assert.equal(altUrl.origin + altUrl.pathname, 'https://wa.me/212624404981')
    assert.ok(draft.includes(sampleBoards[0].reference))
    assert.ok(draft.includes('× 2'))
    assert.ok(draft.includes('Beni Mellal'))
    assert.equal(draft.includes(t.notes + ':'), false)

    const withNotes = orderMessage([sampleLine], 'Casablanca', 'Urgent & fragile', lang, t)
    assert.ok(withNotes.includes(t.notes + ': Urgent & fragile'))
  }
})

test('catalog excludes LGP/backlight, hides board prices, and keeps 30%-reduced TV prices', () => {
  assert.deepEqual([...categories], ['televisions', 'motherboards'])
  assert.equal(products.length, 0)
  assert.equal(sampleBoards.length, 6)
  assert.ok(sampleBoards.every((p) => p.priceMAD === null))
  assert.deepEqual(
    sampleTvs.map((p) => p.priceMAD),
    [3145, 4755, 2445, 1745, 1535, 1045, 5245, 3705, 2725, 4545, 2025, 975],
  )
})

test('isolated search and filter fixtures', () => {
  const sample = {
    category: 'motherboards',
    brand: 'Fixture',
    name: { en: 'Board', fr: 'Carte mère', ar: 'اللوحة الأم' },
    reference: 'TEST-20',
    priceMAD: 20,
    added: '2026-04-03',
  }
  const items = [
    sample,
    { ...sample, brand: 'Sample', priceMAD: 40, reference: 'TEST-21', added: '2026-05-03' },
    { ...sample, reference: 'TEST-22', priceMAD: null, added: '2026-06-03' },
  ]
  const filter = (q) => filterProducts(items, new URLSearchParams(q), 'ar').map((p) => p.priceMAD)
  assert.deepEqual(filter('q=carte+mere'), [null, 40, 20])
  assert.deepEqual(filter('q=لوحة&brand=Sample&category=motherboards'), [40])
  assert.deepEqual(filter('q=Test20'), [20])
  assert.deepEqual(filter('q=fixture&sort=asc'), [20, null])
  assert.deepEqual(filter('sort=desc'), [40, 20, null])
  assert.deepEqual(filter('q=absent'), [])
})
