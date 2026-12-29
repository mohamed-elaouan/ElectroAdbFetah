import { useLayoutEffect, useRef, useState, useEffect, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import {
  ChevronDown,
  ClipboardList,
  Clock3,
  Globe2,
  Menu,
  X,
  House,
  ShoppingBag,
  ShoppingCart,
  Info,
  MapPin,
  Search,
  Truck,
  LayoutGrid,
} from 'lucide-react'
import { languages, business, whatsapp, type Lang } from '../domain'
import { useLang } from '../i18n'
import { useCart } from '../cart'
import { SearchBar, WhatsAppIcon, BusinessInfo } from './Shared'

function Logo() {
  const { t } = useLang()
  return (
    <Link to="/" aria-label={'ElectroAbdFetah · ' + t.home} className="logo">
      <img src="/mark.svg" width="49" height="42" alt="" />
      <span dir="ltr">
        Electro<b>AbdFetah</b>
      </span>
    </Link>
  )
}

export default function Layout({ children }: { children: ReactNode }) {
  const { lang, t, select } = useLang(),
    { count } = useCart(),
    loc = useLocation()
  const [panel, setPanel] = useState<'menu' | 'search' | null>(null)
  const [scrolled, setScrolled] = useState(false)
  const open = panel === 'menu'
  const searching = panel === 'search'
  const searchButton = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null),
    toggle = useRef<HTMLButtonElement>(null)
  const floating = useRef<HTMLAnchorElement>(null)
  const nav = [
    { path: '/', label: t.home, icon: House },
    { path: '/products', label: t.products, icon: ShoppingBag },
    { path: '/categories', label: t.categories, icon: LayoutGrid },
    { path: '/how-to-order', label: t.howToOrder, icon: ClipboardList },
    { path: '/about', label: t.about, icon: Info },
    { path: '/contact', label: t.contact, icon: MapPin },
  ]
  useLayoutEffect(() => {
    if (searching) header.current?.querySelector<HTMLInputElement>('input[type=search]')?.focus()
  }, [searching])
  useLayoutEffect(() => {
    setPanel(null)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [loc.key])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])
  useEffect(() => {
    // Leave links and form controls at the lower corner accessible while scrolling.
    const button = floating.current!
    function avoidOverlap() {
      const compact = window.innerWidth <= 680
      if (compact) {
        button.hidden = true
        return
      }
      const left = document.documentElement.dir === 'rtl'
      const x = 55
      const y = window.innerHeight - 55
      const center = left ? x : window.innerWidth - x
      button.hidden = [-18, 0, 18].some((dx) =>
        [-18, 0, 18].some((dy) =>
          document
            .elementsFromPoint(center + dx, y + dy)
            .some(
              (el) =>
                el !== button &&
                !button.contains(el) &&
                !!el.closest('a,button,input,textarea,select,summary,iframe,.error'),
            ),
        ),
      )
    }
    const observer = new ResizeObserver(avoidOverlap)
    observer.observe(document.body)
    window.addEventListener('scroll', avoidOverlap)
    window.addEventListener('resize', avoidOverlap)
    avoidOverlap()
    const blur = (e: PointerEvent) => {
      if (!header.current?.contains(e.target as Node)) setPanel(null)
    }
    const desktop = window.matchMedia('(min-width: 1101px)')
    const resetMenu = () => setPanel(null)
    desktop.addEventListener('change', resetMenu)
    document.addEventListener('pointerdown', blur)
    return () => {
      desktop.removeEventListener('change', resetMenu)
      observer.disconnect()
      window.removeEventListener('scroll', avoidOverlap)
      window.removeEventListener('resize', avoidOverlap)
      document.removeEventListener('pointerdown', blur)
    }
  }, [loc.key, lang])
  return (
    <>
      <a className="skip" href="#main">
        {t.skip}
      </a>
      <div className="topbar">
        <div className="wrap topbar-inner">
          <div className="topbar-items">
            <span>
              <Truck size={14} />
              {t.tickDelivery}
            </span>
            <span>
              <MapPin size={14} />
              {t.location}
            </span>
            <span>
              <Clock3 size={14} />
              {t.days} · <bdi dir="ltr">{business.hours}</bdi>
            </span>
          </div>
          <div className="topbar-phones">
            {business.phones.map(({ phone, display }, i) => (
              <a
                key={phone}
                className="topbar-wa"
                href={whatsapp(t.hello, phone)}
                target="_blank"
                rel="noreferrer"
              >
                <WhatsAppIcon size={14} />
                {i === 0 && <span>{t.support}</span>}
                <bdi dir="ltr">{display}</bdi>
              </a>
            ))}
          </div>
        </div>
      </div>
      {panel && <div className="nav-backdrop" aria-hidden="true" onClick={() => setPanel(null)} />}
      <header
        ref={header}
        className={scrolled ? 'scrolled' : undefined}
        onBlur={(e) => {
          if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) setPanel(null)
        }}
        onKeyDown={(e) => {
          if (panel && e.key === 'Escape') {
            setPanel(null)
            const trigger = searching ? searchButton : toggle
            trigger.current?.focus()
          }
        }}
      >
        <div className="wrap head">
          <Logo />
          <button
            ref={toggle}
            className="hamburger"
            aria-label={t.menu}
            aria-expanded={open}
            aria-controls="nav"
            onClick={() => setPanel(open ? null : 'menu')}
          >
            {open ? <X /> : <Menu />}
          </button>
          <nav id="nav" aria-label={t.menu} className={open ? 'show' : ''}>
            {nav.map(({ path, label, icon: Icon }) => (
              <NavLink key={path} to={path} onClick={() => setPanel(null)}>
                <Icon size={18} strokeWidth={1.85} aria-hidden="true" />
                {label}
              </NavLink>
            ))}
            <div className="drawer-extra">
              <div className="drawer-langs" role="group" aria-label={t.language}>
                {Object.entries(languages).map(([key, value]) => (
                  <button
                    key={key}
                    type="button"
                    lang={key}
                    className={lang === key ? 'active' : undefined}
                    onClick={() => {
                      select(key as Lang)
                      setPanel(null)
                    }}
                  >
                    {value}
                  </button>
                ))}
              </div>
              <div className="drawer-wa-list">
                {business.phones.map(({ phone, display }, i) => (
                  <a
                    key={phone}
                    className={i === 0 ? 'drawer-wa' : 'drawer-wa secondary'}
                    href={whatsapp(t.hello, phone)}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => setPanel(null)}
                  >
                    <WhatsAppIcon size={18} />
                    <span>{t.chat}</span>
                    <bdi dir="ltr">{display}</bdi>
                  </a>
                ))}
              </div>
            </div>
          </nav>
          <div className="tools">
            <button
              className="search-toggle"
              ref={searchButton}
              aria-label={t.search}
              aria-expanded={searching}
              aria-controls="shop-search"
              onClick={() => setPanel(searching ? null : 'search')}
            >
              {searching ? <X size={21} /> : <Search size={21} />}
            </button>
            <div id="shop-search" hidden={!searching}>
              <SearchBar />
              <div className="shortcuts">
                <Link to="/products?category=lgp">{t.lgp}</Link>
                <Link to="/products?category=motherboards">{t.motherboards}</Link>
                <Link to="/products?category=televisions">{t.televisions}</Link>
              </div>
            </div>
            <NavLink
              to="/cart"
              className="cart-link"
              aria-label={t.cart + (count ? ' (' + count + ')' : '')}
            >
              <ShoppingCart size={20} />
              {count > 0 && <span className="cart-badge">{count}</span>}
            </NavLink>
            <label className="language">
              <Globe2 size={19} />
              <span lang={lang}>{languages[lang]}</span>
              <b aria-hidden="true">{lang.toUpperCase()}</b>
              <ChevronDown size={15} />
              <select
                aria-label={t.language}
                value={lang}
                onChange={(e) => {
                  select(e.target.value as Lang)
                  setPanel(null)
                }}
              >
                {Object.entries(languages).map(([key, value]) => (
                  <option key={key} value={key} lang={key}>
                    {value}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </header>
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      <footer>
        <div className="wrap">
          <div className="footer-grid">
            <div>
              <Logo />
              <p>
                {t.parts} {t.homeSecond}
              </p>
              <div className="footer-phones">
                {business.phones.map(({ phone, display }) => (
                  <a
                    key={phone}
                    className="phone"
                    href={whatsapp(t.hello, phone)}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <WhatsAppIcon />
                    <bdi dir="ltr">{display}</bdi>
                  </a>
                ))}
              </div>
            </div>
            <div>
              <h3>{t.links}</h3>
              {nav.slice(1).map(({ path, label }) => (
                <Link key={path} to={path}>
                  {label}
                </Link>
              ))}
              <Link to="/cart">{t.cart}</Link>
            </div>
            <div>
              <h3>{t.info}</h3>
              <Link to="/how-to-order">{t.howToOrder}</Link>
              <Link to="/delivery">{t.delivery}</Link>
              <Link to="/returns">{t.returns}</Link>
              <Link to="/warranty">{t.warranty}</Link>
              <Link to="/faq">{t.faq}</Link>
              <Link to="/privacy">{t.privacy}</Link>
              <Link to="/terms">{t.terms}</Link>
            </div>
            <BusinessInfo />
          </div>
          <div className="copyright">
            <bdi>© {new Date().getFullYear()} ElectroAbdFetah</bdi> · {t.rights}
          </div>
        </div>
      </footer>
      <div className="mobile-bar" role="region" aria-label={t.links}>
        <NavLink to="/" end>
          <House size={20} strokeWidth={1.9} />
          <span>{t.home}</span>
        </NavLink>
        <NavLink to="/products">
          <ShoppingBag size={20} strokeWidth={1.9} />
          <span>{t.products}</span>
        </NavLink>
        <NavLink to="/categories">
          <LayoutGrid size={20} strokeWidth={1.9} />
          <span>{t.categories}</span>
        </NavLink>
        <NavLink to="/cart" className="mobile-bar-cart">
          <span className="mobile-bar-icon">
            <ShoppingCart size={20} strokeWidth={1.9} />
            {count > 0 && <em className="mobile-bar-badge">{count}</em>}
          </span>
          <span>{t.cart}</span>
        </NavLink>
        <a className="mobile-bar-wa" href={whatsapp(t.hello)} target="_blank" rel="noreferrer">
          <WhatsAppIcon size={20} />
          <span>{t.wa}</span>
        </a>
      </div>
      <a
        ref={floating}
        className="floating"
        aria-label={t.chat}
        href={whatsapp(t.hello)}
        target="_blank"
        rel="noreferrer"
      >
        <WhatsAppIcon size={30} />
      </a>
    </>
  )
}
