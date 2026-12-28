import { mkdir, copyFile, readFile } from 'node:fs/promises'
const items = JSON.parse(await readFile('src/products.json', 'utf8'))
const demos = JSON.parse(await readFile('src/sample-tvs.json', 'utf8'))
const boards = JSON.parse(await readFile('src/sample-boards.json', 'utf8'))
const pages = [
  'products',
  'categories',
  'cart',
  'how-to-order',
  'about',
  'contact',
  'delivery',
  'faq',
  'returns',
  'warranty',
  'privacy',
  'terms',
  ...[...items, ...boards, ...demos].map((p) => 'products/' + p.slug),
]
for (const path of pages) {
  await mkdir('dist/' + path, { recursive: true })
  await copyFile('dist/index.html', 'dist/' + path + '/index.html')
}
await copyFile('dist/index.html', 'dist/404.html')
