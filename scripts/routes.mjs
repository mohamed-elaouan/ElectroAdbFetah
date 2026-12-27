import { mkdir, copyFile, readFile } from 'node:fs/promises'
const items = JSON.parse(await readFile('src/products.json', 'utf8'))
const pages = [
  'products',
  'categories',
  'home-repair',
  'about',
  'contact',
  'delivery',
  'faq',
  'returns',
  ...items.map((p) => 'products/' + p.slug),
]
for (const path of pages) {
  await mkdir('dist/' + path, { recursive: true })
  await copyFile('dist/index.html', 'dist/' + path + '/index.html')
}
await copyFile('dist/index.html', 'dist/404.html')
