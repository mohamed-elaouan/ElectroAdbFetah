import { useEffect, useState, type ReactNode } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Clock3, MapPin, Search } from 'lucide-react'
import { business, whatsapp } from '../domain'
import { useLang } from '../i18n'

export function Meta({ title, description }: { title: string; description?: string }) {
  const { t } = useLang()
  useEffect(() => {
    document.title = title + ' | ElectroAbdFetah'
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', description || title + ' · ' + t.intro)
  }, [title, description, t])
  return null
}
export function WhatsAppIcon({ size = 21 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">
      <path
        fillRule="evenodd"
        d="M12 1.25a10.7 10.7 0 0 0-9.27 16.04L1.2 22.84l5.68-1.48A10.7 10.7 0 1 0 12 1.25Zm0 1.95a8.75 8.75 0 1 1-4.5 16.25l-.35-.21-3.18.83.86-3.09-.23-.37A8.75 8.75 0 0 1 12 3.2Z"
      />
      <path d="M8.35 6.9c.4 0 .65.06.83.5l.95 2.23c.16.37-.06.7-.75 1.47-.22.25-.2.42-.05.66a7.78 7.78 0 0 0 3.54 3.01c.3.13.49.1.69-.14l.99-1.19c.2-.24.4-.24.7-.13l2.19 1.04c.39.2.44.3.4.6-.12 1.5-1.32 2.44-2.88 2.41-2.11-.03-5.76-1.92-7.74-5.44-.84-1.5-1.01-3.2.34-4.6.25-.27.5-.42.79-.42Z" />
    </svg>
  )
}
export function Chat({
  message,
  children,
  variant = 'primary',
}: {
  message?: string
  children?: ReactNode
  variant?: string
}) {
  const { t } = useLang()
  return (
    <a
      className={'btn ' + variant}
      href={whatsapp(message || t.hello)}
      target="_blank"
      rel="noopener noreferrer"
    >
      <WhatsAppIcon />
      {children || t.chat}
    </a>
  )
}
export function SearchBar({ inline = false }: { inline?: boolean }) {
  const { t } = useLang(),
    loc = useLocation(),
    navigate = useNavigate()
  const current = new URLSearchParams(loc.search).get('q') || ''
  const [q, setQ] = useState(current)
  useEffect(() => setQ(current), [current, loc.key])
  return (
    <form
      role="search"
      className={inline ? 'search inline-search' : 'search'}
      onSubmit={(e) => {
        e.preventDefault()
        const params = new URLSearchParams(loc.pathname === '/products' ? loc.search : '')
        if (q.trim()) params.set('q', q.trim())
        else params.delete('q')
        navigate('/products?' + params)
      }}
    >
      <input
        name="q"
        type="search"
        dir="auto"
        aria-label={t.search}
        placeholder={t.placeholder}
        value={q}
        maxLength={100}
        onChange={(e) => setQ(e.target.value)}
      />
      <button aria-label={t.search}>
        <Search size={20} />
      </button>
    </form>
  )
}
export function BusinessInfo() {
  const { t, lang } = useLang()
  return (
    <div className="business">
      <div>
        <MapPin />
        <div>
          <strong>{t.address}</strong>
          <p>
            <a className="map-address" href={business.map} target="_blank" rel="noreferrer">
              {business.address[lang]}
            </a>
          </p>
        </div>
      </div>
      <div>
        <Clock3 />
        <div>
          <strong>{t.hours}</strong>
          <p>
            {t.days} · <bdi dir="ltr">{business.hours}</bdi>
          </p>
          <strong className="closed">{t.friday}</strong>
        </div>
      </div>
    </div>
  )
}
export function PageTitle({ title, description }: { title: string; description?: string }) {
  const { t } = useLang()
  return (
    <div className="page-title">
      <Meta title={title} description={description} />
      <div className="wrap">
        <div className="crumbs">
          <Link to="/">{t.home}</Link>
          <span>/</span>
          {title}
        </div>
        <h1>{title}</h1>
      </div>
    </div>
  )
}

export function StorePhoto() {
  const { t } = useLang()
  return (
    <a className="store-photo" href={business.map} target="_blank" rel="noreferrer">
      <img src="/images/storefront.png" width={1493} height={672} loading="lazy" alt={t.storefront} />
      <span>
        <MapPin size={19} />
        {t.openMap}
      </span>
    </a>
  )
}

export function StoreMap() {
  const { t, lang } = useLang()
  const params = new URLSearchParams({ q: business.coordinates, hl: lang, z: '17', output: 'embed' })
  return (
    <iframe
      className="store-map"
      title={t.store + ' · Google Maps'}
      loading="lazy"
      allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin"
      src={'https://www.google.com/maps?' + params.toString()}
    />
  )
}
