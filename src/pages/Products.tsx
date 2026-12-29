import { useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { Check, ChevronDown, Minus, PackageSearch, Plus, ImageOff, ShoppingCart } from 'lucide-react'
import { categories, filterProducts, formatMAD, type Product } from '../domain'
import { useLang } from '../i18n'
import { useCart } from '../cart'
import { Chat, PageTitle, SearchBar } from '../components/Shared'
import { brands, catalog } from '../catalog'

export function BrandDirectory() {
  const { t } = useLang()
  return (
    <section className="directory">
      <div className="section-heading">
        <h2>{t.brandList}</h2>
        <Link to="/products?category=televisions">{t.televisions}</Link>
      </div>
      <div className="brand-links">
        {brands.map((brand) => (
          <Link key={brand} to={'/products?brand=' + encodeURIComponent(brand)}>
            {brand}
          </Link>
        ))}
      </div>
    </section>
  )
}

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
  const hasExamplePrice = Boolean(item.example && item.priceMAD !== null)
  return (
    <div className="price">
      <strong>{item.priceMAD === null ? t.price : formatMAD(item.priceMAD, lang)}</strong>
      <span className={hasExamplePrice ? 'sample-tag' : undefined}>
        {hasExamplePrice
          ? t.examplePrice
          : item.available === null
            ? t.check
            : item.available
              ? t.available
              : t.unavailable}
      </span>
    </div>
  )
}

export function ProductGrid({
  items,
  title,
  note,
}: {
  items: Product[]
  title?: string
  note?: string
}) {
  const { lang, t } = useLang()
  if (!items.length) return null
  return (
    <section className="mt-10">
      {title && <h2 className="mb-6">{title}</h2>}
      {note && <p className="sample-note mb-6 mt-0">{note}</p>}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((p) => {
          const isSampleTV = p.example && p.category === 'televisions'
          return (
            <Link className="product panel" key={p.slug} to={'/products/' + p.slug}>
              <div className="photo">
                <Photo src={p.images[0]} alt={p.name[lang]} />
              </div>
              <p>
                <bdi>
                  {isSampleTV
                    ? p.specifications?.[1]?.value[lang] + ' · ' + t.tvCondition
                    : p.brand + ' · ' + p.reference}
                </bdi>
              </p>
              <h3>{p.name[lang]}</h3>
              <Price item={p} />
              <span className="text-link">{t.details}</span>
            </Link>
          )
        })}
      </div>
    </section>
  )
}

function BoardInquiry({ brand, query }: { brand: string; query: string }) {
  const { t } = useLang()
  const [model, setModel] = useState('')
  const [reference, setReference] = useState(query)
  const [quantity, setQuantity] = useState('1')
  const [city, setCity] = useState('')
  const message = [
    t.boardMessage,
    brand && t.brand + ': ' + brand,
    model.trim() && t.model + ': ' + model.trim(),
    reference.trim() && t.reference + ': ' + reference.trim(),
    t.quantity + ': ' + (quantity || '1'),
    city.trim() && t.city + ': ' + city.trim(),
  ]
    .filter(Boolean)
    .join('\n')
  return (
    <section className="panel board-request">
      <div>
        <h2>{brand === 'Samsung' ? t.samsungBoards : t.boardRequest}</h2>
        <p>{t.boardHint}</p>
        <div className="field-grid">
          <label>
            <span>{t.model}</span>
            <input dir="auto" maxLength={90} value={model} onChange={(e) => setModel(e.target.value)} />
          </label>
          <label>
            <span>{t.reference}</span>
            <input
              dir="auto"
              maxLength={100}
              value={reference}
              onChange={(e) => setReference(e.target.value)}
            />
          </label>
          <label>
            <span>{t.quantity}</span>
            <input
              type="number"
              min="1"
              step="1"
              value={quantity}
              onBlur={() => {
                if (!quantity) setQuantity('1')
              }}
              onChange={(e) => {
                if (!e.target.value || e.target.validity.valid) setQuantity(e.target.value)
              }}
            />
          </label>
          <label>
            <span>{t.city}</span>
            <input maxLength={90} value={city} onChange={(e) => setCity(e.target.value)} />
          </label>
        </div>
        <Chat message={message}>{t.ask}</Chat>
      </div>
      <img src="/images/board.webp" alt="" />
    </section>
  )
}

export function Products() {
  const { t, lang } = useLang(),
    [params, setParams] = useSearchParams()
  const results = filterProducts(catalog, params, lang)
  function filter(key: string, label: string, options: string[][]) {
    return (
      <label className="select">
        <select
          aria-label={label}
          value={params.get(key) || ''}
          onChange={(e) => {
            const next = new URLSearchParams(window.location.search)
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
  const activeCat = params.get('category') || ''
  const boards = activeCat === 'motherboards'
  const lgp = activeCat === 'lgp'
  const tvs = activeCat === 'televisions'
  const message = [
    tvs ? t.tvMessage : boards ? t.boardMessage : t.inquiry,
    params.get('brand'),
    params.get('q'),
  ]
    .filter(Boolean)
    .join('\n')

  function setCategory(cat: string) {
    const next = new URLSearchParams(window.location.search)
    if (cat) next.set('category', cat)
    else next.delete('category')
    setParams(next)
  }

  const hasSampleTV = results.some((p) => p.example && p.category === 'televisions')
  const hasSampleBoard = results.some((p) => p.example && p.category === 'motherboards')

  return (
    <>
      <PageTitle title={boards ? t.motherboards : lgp ? t.lgp : tvs ? t.televisions : t.products} />
      <div className="wrap section">
        <div className="category-chips" role="group" aria-label={t.categories}>
          <button
            type="button"
            className={activeCat === '' ? 'chip active' : 'chip'}
            onClick={() => setCategory('')}
          >
            {t.allCategories}
          </button>
          {categories.map((c) => (
            <button
              type="button"
              key={c}
              className={activeCat === c ? 'chip active' : 'chip'}
              onClick={() => setCategory(c)}
            >
              {t[c]}
            </button>
          ))}
        </div>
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
        <div className="filter-meta">
          <span className="results-count">
            {results.length} {t.resultsCount}
          </span>
          {params.size > 0 && (
            <button className="text-link" onClick={() => setParams({})}>
              {t.clear}
            </button>
          )}
        </div>
        {results.length ? (
          <>
            {hasSampleBoard && !hasSampleTV && <p className="sample-note">{t.sampleBoardNote}</p>}
            {hasSampleTV && <p className="sample-note">{t.sampleNote}</p>}
            <ProductGrid items={results} />
            {boards && (
              <div className="mt-12">
                <BoardInquiry
                  key={params.get('q') || ''}
                  brand={params.get('brand') || ''}
                  query={params.get('q') || ''}
                />
              </div>
            )}
          </>
        ) : (
          <>
            <div className="empty" aria-live="polite">
              <PackageSearch size={56} strokeWidth={1.45} />
              <h2>{params.get('q') || !boards ? t.noResults : t.empty}</h2>
              {!boards && (
                <>
                  <p>{tvs ? t.sampleNote : t.requestHint}</p>
                  <Chat message={message}>{tvs ? t.askTV : t.ask}</Chat>
                </>
              )}
            </div>
            {boards && (
              <BoardInquiry
                key={params.get('q') || ''}
                brand={params.get('brand') || ''}
                query={params.get('q') || ''}
              />
            )}
          </>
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
    { add } = useCart(),
    { slug } = useParams()
  const [index, setIndex] = useState(0),
    [quantity, setQuantity] = useState(1),
    [added, setAdded] = useState(false)
  const product = catalog.find((p) => p.slug === slug)
  if (!product) return <Missing />
  const name = product.name[lang]
  const isSampleTV = Boolean(product.example && product.category === 'televisions')
  const isSampleBoard = Boolean(product.example && product.category === 'motherboards')
  const message = [
    isSampleTV ? t.tvMessage : isSampleBoard ? t.boardMessage : t.inquiry,
    name,
    ...(isSampleTV ? [] : [product.brand, t.reference + ': ' + product.reference]),
    t.quantity + ': ' + quantity,
    location.origin + '/products/' + slug,
  ].join('\n')
  const ticks = [t.tickConfirm, t.tickDelivery, t.tickPickup]
  const updateQty = (next: number) => {
    setQuantity(Math.max(1, Math.trunc(next) || 1))
    setAdded(false)
  }
  return (
    <>
      <PageTitle title={name} description={product.description[lang]} />
      <div className="wrap section">
        <div className="duo">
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
              {product.brand} ·{' '}
              {isSampleTV ? (
                t.televisions
              ) : (
                <>
                  {t.reference} <bdi>{product.reference}</bdi>
                </>
              )}
            </strong>
            <Price item={product} />
            {product.category === 'lgp' && <p className="kit-note">{t.kit}</p>}
            {isSampleTV && <p className="kit-note">{t.tvCondition}</p>}
            {isSampleBoard && <p className="kit-note">{t.boardBadge}</p>}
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
            <div className="qty-row">
              <span>{t.quantity}</span>
              <div className="qty-stepper">
                <button
                  type="button"
                  aria-label={t.decrease}
                  onClick={() => updateQty(quantity - 1)}
                  disabled={quantity <= 1}
                >
                  <Minus size={16} />
                </button>
                <input
                  type="number"
                  min={1}
                  aria-label={t.quantity}
                  value={quantity}
                  onChange={(e) => updateQty(+e.target.value)}
                />
                <button type="button" aria-label={t.increase} onClick={() => updateQty(quantity + 1)}>
                  <Plus size={16} />
                </button>
              </div>
            </div>
            <div className="detail-actions">
              {!product.example && (
                <button
                  type="button"
                  className="btn primary"
                  onClick={() => {
                    add(product.slug, quantity)
                    setAdded(true)
                  }}
                >
                  <ShoppingCart size={20} />
                  {t.addToCart}
                </button>
              )}
              <Chat message={message} variant={product.example ? 'primary' : 'secondary'}>
                {isSampleTV ? t.askTV : isSampleBoard ? t.askBoard : t.askItem}
              </Chat>
            </div>
            {added && (
              <p className="added-note" role="status">
                <Check size={18} />
                <span>{t.added}</span>
                <Link className="text-link" to="/cart">
                  {t.viewCart}
                </Link>
              </p>
            )}
            <ul className="detail-ticks">
              {ticks.map((item) => (
                <li key={item}>
                  <Check size={16} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
        {!isSampleTV && (
          <div className="detail-extra">
            <article className="panel">
              <h3>{t.shipPay}</h3>
              <p>{t.shippingText}</p>
            </article>
            <article className="panel">
              <h3>{t.warranty}</h3>
              <p>{t.returnsText}</p>
            </article>
            <article className="panel">
              <h3>{t.compat}</h3>
              <p>{t.matchText}</p>
            </article>
          </div>
        )}
      </div>
    </>
  )
}
