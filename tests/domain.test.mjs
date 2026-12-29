import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { business, orderMessage, whatsapp, filterProducts, categories } from '../src/domain.ts'

const products = JSON.parse(readFileSync('src/products.json', 'utf8'))
const sampleBoards = JSON.parse(readFileSync('src/sample-boards.json', 'utf8'))
const sampleTvs = JSON.parse(readFileSync('src/sample-tvs.json', 'utf8'))

test('locale coverage, rename, removal of home-repair keys, and order draft encoding', () => {
  const read = (lang) => JSON.parse(readFileSync('src/locales/' + lang + '.json', 'utf8'))
  const forbiddenKeys = ['repair', 'service', 'book', 'visitInfo', 'repairIntro', 'bookingIntro', 'qVisit']
  for (const lang of ['ar', 'fr', 'en']) {
    const t = read(lang)
    assert.deepEqual(Object.keys(t).sort(), Object.keys(read('ar')).sort())
    assert.ok(Object.values(t).every((s) => s.trim()))
    for (const key of forbiddenKeys) assert.equal(Object.hasOwn(t, key), false)
    const serialized = JSON.stringify(t)
    assert.equal(serialized.includes('ElectroFetah'), false)
    assert.equal(serialized.includes('إلكترو فتاح'), false)
    assert.equal(/جملة|en gros|wholesale/i.test(serialized), false)

    const sampleLine = { product: products[0], quantity: 2 }
    const draft = orderMessage([sampleLine], 'Beni Mellal', '', lang, t)
    const url = new URL(whatsapp(draft))
    assert.equal(url.origin + url.pathname, 'https://wa.me/212693401444')
    assert.equal(url.searchParams.get('text'), draft)
    const altUrl = new URL(whatsapp(draft, business.phones[1].phone))
    assert.equal(altUrl.origin + altUrl.pathname, 'https://wa.me/212624404981')
    assert.ok(draft.includes(products[0].reference))
    assert.ok(draft.includes('× 2'))
    assert.ok(draft.includes('Beni Mellal'))
    assert.equal(draft.includes(t.notes + ':'), false)

    const withNotes = orderMessage([sampleLine], 'Casablanca', 'Urgent & fragile', lang, t)
    assert.ok(withNotes.includes(t.notes + ': Urgent & fragile'))
  }
})

test('catalog inventory contains 12 valid LGP products (hidden prices), hidden board prices, and 30%-reduced TV prices', () => {
  assert.equal(products.length, 12)
  assert.ok(products.every((p) => p.priceMAD === null))
  assert.ok(sampleBoards.every((p) => p.priceMAD === null))
  assert.deepEqual(
    sampleTvs.map((p) => p.priceMAD),
    [3145, 4755, 2445, 1745, 1535, 1045, 5245, 3705, 2725, 4545, 2025, 975],
  )
  const slugs = new Set()
  for (const p of products) {
    assert.equal(p.category, 'lgp')
    assert.ok(categories.includes(p.category))
    assert.ok(/^[a-z0-9-]+$/.test(p.slug))
    assert.equal(slugs.has(p.slug), false)
    slugs.add(p.slug)
    assert.equal(p.priceMAD, null)
    assert.equal(p.available, true)
    assert.ok(p.images.length >= 1)
    assert.equal(p.slug.includes('led'), false)
  }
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

  const lgpFiltered = filterProducts(products, new URLSearchParams('category=lgp&brand=LG'), 'en')
  assert.equal(lgpFiltered.length, 1)
  assert.equal(lgpFiltered[0].slug, 'lgp-65nano')
})
