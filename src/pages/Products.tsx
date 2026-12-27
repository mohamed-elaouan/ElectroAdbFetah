import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ChevronDown, PackageSearch, ImageOff } from 'lucide-react'
import { categories, filterProducts, type Product } from '../domain'
import { useLang } from '../i18n'
import { Chat, PageTitle, SearchBar } from '../components/Shared'
import inventory from '../products.json'

export const items: Product[] = inventory as Product[]

function Photo({ src, alt }: { src: string; alt: string }) {
  const { t } = useLang()
  const [failed, setFailed] = useState(false)
  return failed ? (
    <span className="flex gap-2">
      <ImageOff />
      {t.imageMissing}
    </span>
  ) : (
    <img src={src} alt={alt} loading="lazy" onError={() => setFailed(true)} />
  )
}
function Price({ item }: { item: Product }) {
  const { lang, t } = useLang()
  return (
    <div className="price">
      <strong>
        {item.priceMAD === null
          ? t.price
          : new Intl.NumberFormat(lang + '-MA', {
              style: 'currency',
              currency: 'MAD',
              minimumFractionDigits: 0,
            }).format(item.priceMAD)}
      </strong>
      <span>{item.available === null ? t.check : item.available ? t.available : t.unavailable}</span>
    </div>
  )
}
export function ProductGrid({ items, title }: { items: Product[]; title?: string }) {
  const { lang, t } = useLang()
  if (!items.length) return null
  return (
    <section className="mt-10">
      {title && <h2 className="mb-6">{title}</h2>}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {items.map((p) => (
          <Link className="product panel" key={p.slug} to={'/products/' + p.slug}>
            <div className="photo">
              <Photo src={p.images[0]} alt={p.name[lang]} />
            </div>
            <p>
              <bdi>
                {p.brand} · {p.reference}
              </bdi>
            </p>
            <h3>{p.name[lang]}</h3>
            <Price item={p} />
            <span className="text-link">{t.details}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
export function Products() {
  const { t, lang } = useLang(),
    [params, setParams] = useSearchParams()
  const results = filterProducts(items, params, lang)
  const brands = [...new Set(items.map((p) => p.brand))].sort()
  function filter(key: string, label: string, options: string[][]) {
    return (
      <label className="select">
        <select
          aria-label={label}
          value={params.get(key) || ''}
          onChange={(e) => {
            const next = new URLSearchParams(params)
            if (e.target.value) next.set(key, e.target.value)
            else next.delete(key)
            setParams(next)
          }}
        >
          {options.map(([value, text]) => (
            <option value={value} key={value}>
              {text}
            </option>
          ))}
        </select>
        <ChevronDown size={18} />
      </label>
    )
  }
  const message = [
    t.inquiry,
    params.get('category') === 'motherboards' ? t.motherboards : '',
    params.get('brand'),
    params.get('q'),
  ]
    .filter(Boolean)
    .join('\n')
  return (
    <>
      <PageTitle title={t.products} />
      <div className="wrap section">
        <div className="filters">
          <SearchBar inline />
          {filter('category', t.categories, [
            ['', t.allCategories],
            ...categories.map((c) => [c, t[c]]),
          ])}
          {filter('brand', t.brand, [['', t.allBrands], ...brands.map((b) => [b, b])])}
          {filter('sort', t.sort, [
            ['', t.newest],
            ['asc', t.asc],
            ['desc', t.desc],
          ])}
        </div>
        {params.size > 0 && (
          <button className="text-link mt-5" onClick={() => setParams({})}>
            {t.clear}
          </button>
        )}
        {results.length ? (
          <ProductGrid items={results} />
        ) : (
          <div className="empty" aria-live="polite">
            <PackageSearch size={56} strokeWidth={1.45} />
            <h2>{params.get('q') || items.length ? t.noResults : t.empty}</h2>
            <p>{t.requestHint}</p>
            <Chat message={message}>{t.ask}</Chat>
          </div>
        )}
      </div>
    </>
  )
}
export function Missing() {
  const { t } = useLang()
  return (
    <div className="empty">
      <PageTitle title={t.missing} />
      <h2>404</h2>
      <Link className="btn primary" to="/">
        {t.home}
      </Link>
    </div>
  )
}
export function Detail() {
  const { t, lang } = useLang(),
    { slug } = useParams()
  const [index, setIndex] = useState(0),
    [quantity, setQuantity] = useState(1)
  const product = items.find((p) => p.slug === slug)
  if (!product) return <Missing />
  const name = product.name[lang]
  const message = [
    t.inquiry,
    name,
    product.brand,
    t.reference + ': ' + product.reference,
    t.quantity + ': ' + quantity,
    location.origin + '/products/' + slug,
  ].join('\n')
  return (
    <>
      <PageTitle title={name} description={product.description[lang]} />
      <div className="wrap section duo">
        <div className="gallery">
          <div className="photo">
            <Photo key={index} src={product.images[index]} alt={name} />
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2 flex-wrap">
              {product.images.map((src, i) => (
                <button
                  key={src}
                  aria-pressed={i === index}
                  aria-label={t.image + ' ' + (i + 1)}
                  onClick={() => setIndex(i)}
                >
                  <Photo src={src} alt="" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="detail">
          <strong>
            {product.brand} · {t.reference} <bdi>{product.reference}</bdi>
          </strong>
          <Price item={product} />
          <p>{product.description[lang]}</p>
          {!!product.specifications?.length && (
            <>
              <h3>{t.specs}</h3>
              <dl>
                {product.specifications.map((s) => (
                  <div className="flex gap-4" key={s.label.en}>
                    <dt>{s.label[lang]}</dt>
                    <dd>{s.value[lang]}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          <label>
            {t.quantity}
            <input
              type="number"
              min={1}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, Math.trunc(+e.target.value) || 1))}
            />
          </label>
          <Chat message={message}>{t.askItem}</Chat>
        </div>
      </div>
    </>
  )
}
