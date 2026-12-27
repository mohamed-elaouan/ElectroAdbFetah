import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { bookingMessage, validate, whatsapp, filterProducts, fields } from '../src/domain.ts'

const data = {
  name: 'Test',
  phone: '06 12 34 56 78',
  brand: 'Fixture',
  model: '',
  city: 'Beni Mellal',
  date: '2027-01-02',
  problem: 'Audio & vidéo + صورة',
  extra: '',
}
const now = '2026-12-27'
test('local numbers, international numbers and Arabic digits', () => {
  for (const phone of [data.phone, '+212612345678', '٠٦١٢٣٤٥٦٧٨', '00212612345678'])
    assert.deepEqual(validate({ ...data, phone }, now), {})
  for (const phone of ['', '+212000', 'abc', '1234', '0000000000'])
    assert.ok(validate({ ...data, phone }, now).phone)
})
test('calendar and required fields', () => {
  for (const key of fields.filter((f) => !['model', 'extra'].includes(f)))
    assert.equal(validate({ ...data, [key]: '  ' }, now)[key], 'required')
  for (const date of ['2026-12-26', '2027-02-30', 'abc'])
    assert.equal(validate({ ...data, date }, now).date, 'badDate')
  assert.equal(validate({ ...data, date: '2027-01-01' }, now).date, 'friday')
  assert.deepEqual(validate({ ...data, date: now }, now), {})
})
test('locale coverage, draft encoding and omission of optional values', () => {
  const read = (lang) => JSON.parse(readFileSync('src/locales/' + lang + '.json'))
  for (const lang of ['ar', 'fr', 'en']) {
    const t = read(lang)
    assert.deepEqual(Object.keys(t).sort(), Object.keys(read('ar')).sort())
    assert.ok(Object.values(t).every((s) => s.trim()))
    const draft = bookingMessage(data, t)
    const url = new URL(whatsapp(draft))
    assert.equal(url.origin + url.pathname, 'https://wa.me/212693401444')
    assert.equal(url.searchParams.get('text'), draft)
    assert.ok(
      draft.includes(data.problem) && !draft.includes(t.extra + ':') && !draft.includes(t.model + ':'),
    )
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
})
