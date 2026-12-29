import { chromium } from 'playwright'
import { createServer } from 'vite'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const server = await createServer({ server: { host: '127.0.0.1', port: 5193 } })
await server.listen()
const origin = server.resolvedUrls.local[0]
const browser = await chromium.launch(
  process.env.BROWSER_PATH
    ? { executablePath: process.env.BROWSER_PATH }
    : { channel: process.env.BROWSER_CHANNEL || 'chrome' },
)
const pin = 'https://maps.app.goo.gl/rqGY6bpxyzchVYwA9'
const examples = JSON.parse(readFileSync('src/sample-tvs.json', 'utf8'))
const demoBoards = JSON.parse(readFileSync('src/sample-boards.json', 'utf8'))
const inventory = JSON.parse(readFileSync('src/products.json', 'utf8'))
const errors = []

try {
  const page = await browser.newPage()
  page.setDefaultTimeout(5000)
  await page.route('https://www.google.com/maps?**', (route) =>
    route.fulfill({ status: 200, contentType: 'text/html', body: '<html></html>' }),
  )
  page.on('pageerror', (e) => errors.push(e.message))

  await page.goto(origin)
  await page.waitForSelector('.hero')
  assert.equal(await page.locator('html').getAttribute('dir'), 'rtl')
  assert.equal(await page.locator('html').getAttribute('lang'), 'ar')

  // Legacy /home-repair route must redirect to /delivery
  await page.goto(origin + 'home-repair')
  await page.waitForURL('**/delivery')
  assert.ok(page.url().endsWith('/delivery'))

  for (const lang of ['ar', 'fr', 'en']) {
    const copy = JSON.parse(readFileSync('src/locales/' + lang + '.json', 'utf8'))
    await page.locator('.language select').selectOption(lang)
    for (const path of [
      '',
      'products',
      'categories',
      'how-to-order',
      'cart',
      'about',
      'contact',
      'delivery',
      'returns',
      'warranty',
      'faq',
      'privacy',
      'terms',
      'missing',
    ]) {
      await page.goto(origin + path)
      await page.locator('h1').waitFor()
      await page.evaluate(() => document.fonts.ready)
      assert.equal(await page.locator('html').getAttribute('lang'), lang)
      assert.equal(await page.locator('html').getAttribute('dir'), lang === 'ar' ? 'rtl' : 'ltr')
      assert.ok((await page.locator('footer').innerText()).includes(copy.friday))
      assert.ok((await page.locator('footer').innerText()).includes('09:00–20:00'))
      assert.ok((await page.locator('footer').innerText()).includes('ElectroAbdFetah'))
      assert.ok((await page.locator('footer').innerText()).includes('+212 693 401 444'))
      assert.ok((await page.locator('footer').innerText()).includes('+212 624 404 981'))
      const urls = await page.locator('a').evaluateAll((as) => as.map((a) => a.getAttribute('href')))
      assert.ok(
        urls.every(
          (h) =>
            h &&
            (h === pin ||
              h.startsWith('/') ||
              h.startsWith('#') ||
              h.startsWith('https://wa.me/212693401444?text=') ||
              h.startsWith('https://wa.me/212624404981?text=')),
        ),
      )
      await page.evaluate(() =>
        Promise.all(
          [...document.images].map((img) => {
            img.loading = 'eager'
            return img.decode()
          }),
        ),
      )
      for (const width of [320, 390, 768, 1110, 1440]) {
        await page.setViewportSize({ width, height: 850 })
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth - window.innerWidth,
        )
        if (overflow > 1) errors.push([lang, path, width, overflow])
      }
      if (['', 'about', 'contact'].includes(path)) {
        const frame = page.locator('.store-map')
        const src = new URL(await frame.getAttribute('src'))
        assert.equal(src.origin, 'https://www.google.com')
        assert.equal(src.searchParams.get('q'), '32.3384113,-6.3552824')
        assert.equal(src.searchParams.get('hl'), lang)
        assert.equal(src.searchParams.get('output'), 'embed')
        assert.ok(await frame.isVisible())
        assert.equal(await page.locator('.store-photo').getAttribute('href'), pin)
        assert.equal(await page.locator('.store-photo img').evaluate((img) => img.naturalWidth), 1493)
      }
      if (path === 'products') {
        assert.equal(
          await page.locator('.product').count(),
          examples.length + demoBoards.length + inventory.length,
        )
        assert.equal(await page.locator('.product .sample-tag').count(), examples.length)
        await page.locator('.filters select').first().selectOption('motherboards')
        await page.waitForFunction((n) => document.querySelectorAll('.product').length === n, demoBoards.length)
        assert.equal(await page.locator('.product .price strong').first().innerText(), copy.price)
        await page.locator('.filters select').first().selectOption('televisions')
        await page.waitForURL(/category=televisions/)
        await page.locator('.filters select').last().selectOption('asc')
        await page.waitForFunction(
          () => document.querySelector('.product')?.getAttribute('href') === '/products/demo-echolink-32',
        )
        // Check a sample motherboard detail page (no price & no "example price" tag)
        const board = demoBoards[0]
        await page.goto(origin + 'products/' + board.slug)
        await page.locator('.detail').waitFor()
        assert.equal(await page.locator('.detail .sample-tag').count(), 0)
        assert.equal(await page.locator('.detail .price strong').innerText(), copy.price)
        const boardMsg = new URL(await page.locator('.detail a.btn').getAttribute('href')).searchParams.get(
          'text',
        )
        assert.ok(boardMsg.includes(copy.boardMessage) && boardMsg.includes(board.reference))
        // Check a sample TV detail page
        const tv = examples[0]
        await page.goto(origin + 'products/' + tv.slug)
        await page.locator('.detail').waitFor()
        assert.equal(await page.locator('.detail .sample-tag').innerText(), copy.examplePrice)
        const message = new URL(await page.locator('.detail a.btn').getAttribute('href')).searchParams.get(
          'text',
        )
        assert.ok(message.includes(copy.tvMessage) && message.includes(tv.brand))
        assert.ok(!message.includes(String(tv.priceMAD)))
      }
      if (path === '') {
        assert.equal(await page.locator('nav a.active').getAttribute('href'), '/')
        await page.locator('.search-toggle').click()
        assert.ok(await page.locator('.head input').evaluate((el) => document.activeElement === el))
        await page.keyboard.press('Escape')
        assert.ok(await page.locator('.head input').isHidden())
        const expectedBrands = new Set([...examples, ...demoBoards, ...inventory].map((p) => p.brand)).size
        assert.equal(await page.locator('.brand-links a').count(), expectedBrands)
        assert.equal(await page.locator('.info-card').count(), 4)
        assert.equal(await page.title(), copy.parts + ' ' + copy.homeSecond + ' | ElectroAbdFetah')
        assert.ok((await page.locator('.orders').innerText()).includes(copy.pickup))
        await page.locator('a[href="/delivery#pickup"]').click()
        await page.locator('#pickup').waitFor()
        assert.equal(await page.locator('#pickup').innerText(), copy.pickup)
        assert.equal(await page.locator('#payment').innerText(), copy.payment)
      }
      if (path === 'categories') {
        await page.locator('.brand-links a[href*="brand=LG"]').click()
        const lgCount = [...examples, ...demoBoards, ...inventory].filter((p) => p.brand === 'LG').length
        await page.waitForFunction((n) => document.querySelectorAll('.product').length === n, lgCount)
        await page.goto(origin + 'categories')
        await page.locator('.board a[href*="brand=Samsung"]').click()
        await page.locator('.board-request').waitFor()
        assert.equal(await page.locator('.board-request h2').innerText(), copy.samsungBoards)
        const samsungBoards = demoBoards.filter((b) => b.brand === 'Samsung').length
        assert.equal(await page.locator('.product').count(), samsungBoards)
        const fields = page.locator('.board-request input')
        for (const [i, value] of ['TV-SAMPLE', 'TEST & REF', '4', 'Beni Mellal'].entries())
          await fields.nth(i).fill(value)
        const draft = new URL(await page.locator('.board-request a').getAttribute('href'))
        assert.equal(draft.pathname, '/212693401444')
        for (const field of [
          copy.boardMessage,
          'Samsung',
          'TV-SAMPLE',
          'TEST & REF',
          copy.quantity + ': 4',
          'Beni Mellal',
        ])
          assert.ok(draft.searchParams.get('text').includes(field))
        await page.setViewportSize({ width: 320, height: 780 })
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 320)
      }
      if (path === 'how-to-order') {
        assert.equal(await page.locator('.step-card').count(), 5)
      }
      if (path === 'faq') {
        await page.locator('summary').first().click()
        assert.equal(await page.locator('details[open]').count(), 1)
        assert.ok((await page.locator('details[open]').innerText()).includes(copy.noRepair))
      }
    }

    // Test Add to Cart -> Cart -> WhatsApp order -> Remove (using a sample motherboard)
    await page.goto(origin + 'products/demo-board-samsung-bn41')
    await page.locator('.detail input').fill('2')
    await page.locator('.detail button.primary').click()
    await page.locator('.added-note').waitFor()
    assert.equal(await page.locator('.cart-badge').innerText(), '2')
    await page.locator('.cart-link').click()
    await page.locator('.cart-item').waitFor()
    await page.locator('.cart-summary input').fill('Beni Mellal')
    await page.locator('.cart-summary textarea').fill('Test note')
    const orderUrl = new URL(await page.locator('.cart-summary a.btn').getAttribute('href'))
    assert.equal(orderUrl.pathname, '/212693401444')
    const text = orderUrl.searchParams.get('text')
    assert.ok(text.includes('BN41-02756B') && text.includes('× 2') && text.includes('Beni Mellal') && text.includes('Test note'))
    await page.locator('.cart-remove').click()
    await page.locator('.empty').waitFor()

    await page.setViewportSize({ width: 375, height: 800 })
    await page.locator('.hamburger').click()
    await page.keyboard.press('Escape')
    assert.ok(await page.locator('nav').isHidden())
    await page.locator('.hamburger').click()
    await page.locator('nav a[href="/products"]').click()
    await page.locator('.filters').waitFor()
    await page.locator('.search-toggle').click()
    await page.locator('.head input').fill('Ask & check+')
    await page.locator('.head input').press('Enter')
    await page.locator('.empty h2').getByText(copy.noResults).waitFor()
    const link = await page.locator('.empty a').getAttribute('href')
    assert.ok(new URL(link).searchParams.get('text').includes('Ask & check+'))
    await page.locator('.section button.text-link').click()
    await page.locator('.filters select').first().selectOption('motherboards')
    assert.ok(page.url().includes('motherboards'))
    console.log(lang, 'pages, layout, FAQ, cart, how-to-order, navigation and search checked')
  }

  // Inject isolated test inventory into this browser only.
  const name = { ar: 'تجربة', fr: 'Exemple', en: 'Test board' }
  const fixture = {
    name,
    description: name,
    category: 'motherboards',
    featured: true,
    available: true,
    brand: 'Fixture',
    slug: 'fixture',
    priceMAD: 100,
    reference: 'TEST-1',
    images: ['/mark.svg', '/images/board.webp'],
    added: '2026-01-01',
  }
  await page.route('**/src/products.json*', (route) =>
    route.fulfill({
      contentType: 'application/javascript',
      body:
        'export default ' +
        JSON.stringify([
          fixture,
          { ...fixture, brand: 'Other', slug: 'other', reference: 'TEST-2', priceMAD: 75 },
        ]),
    }),
  )
  await page.goto(origin)
  await page.locator('a.product').first().waitFor()
  await page.goto(origin + 'products')
  await page.locator('.filters select').last().selectOption('asc')
  await page.waitForFunction(
    () => document.querySelector('.product')?.getAttribute('href') === '/products/other',
  )
  assert.equal(await page.locator('.product').first().getAttribute('href'), '/products/other')
  await page.locator('.filters select').nth(1).selectOption('Fixture')
  await page.waitForFunction(() => document.querySelectorAll('.product').length === 1)
  await page.locator('a.product').click()
  await page.locator('.gallery button').last().click()
  assert.equal(await page.locator('.gallery .photo img').getAttribute('src'), '/images/board.webp')
  await page.locator('.detail input').fill('3')
  const msg = new URL(await page.locator('.detail a.btn').getAttribute('href')).searchParams.get('text')
  assert.ok(msg.includes('TEST-1') && msg.includes('Quantity: 3'))
  assert.deepEqual(errors, [])
  console.log('Product grid, gallery, cart, inquiry and layout checks passed')
} finally {
  await browser.close()
  await server.close()
}
