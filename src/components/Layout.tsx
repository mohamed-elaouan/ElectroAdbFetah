import { useLayoutEffect, useRef, useState, useEffect, type ReactNode } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ChevronDown, Globe2, Menu, X } from 'lucide-react'
import { languages, business, whatsapp, type Lang } from '../domain'
import { useLang } from '../i18n'
import { SearchBar, WhatsAppIcon, BusinessInfo } from './Shared'

function Logo() {
  const { t } = useLang()
  return (
    <Link to="/" aria-label={'ElectroFetah · ' + t.home} className="logo">
      <img src="/mark.svg" width="49" height="42" alt="" />
      <span dir="ltr">
        Electro<b>Fetah</b>
      </span>
    </Link>
  )
}
export default function Layout({ children }: { children: ReactNode }) {
  const { lang, t, select } = useLang(),
    loc = useLocation()
  const [open, setOpen] = useState(false)
  const header = useRef<HTMLElement>(null),
    toggle = useRef<HTMLButtonElement>(null)
  const floating = useRef<HTMLAnchorElement>(null)
  const nav = [
    ['/', t.home],
    ['/products', t.products],
    ['/home-repair', t.repair],
    ['/about', t.about],
    ['/contact', t.contact],
  ]
  useLayoutEffect(() => {
    setOpen(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [loc.key])
  useEffect(() => {
    // Leave links and form controls at the lower corner accessible while scrolling.
    const button = floating.current!
    function avoidOverlap() {
      const compact = window.innerWidth <= 680
      const left = document.documentElement.dir === 'rtl'
      const x = compact ? 40 : 55
      const y = window.innerHeight - (compact ? 41 : 55)
      const center = left ? x : window.innerWidth - x
      button.hidden = [-18, 0, 18].some((dx) =>
        [-18, 0, 18].some((dy) =>
          document
            .elementsFromPoint(center + dx, y + dy)
            .some(
              (el) =>
                el !== button &&
                !button.contains(el) &&
                !!el.closest('a,button,input,textarea,select,summary,.error'),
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
      if (!header.current?.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', blur)
    return () => {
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
      <header
        ref={header}
        onKeyDown={(e) => {
          if (open && e.key === 'Escape') {
            setOpen(false)
            toggle.current?.focus()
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
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
          <nav id="nav" className={open ? 'show' : ''}>
            {nav.map(([path, label]) => (
              <NavLink key={path} to={path} onClick={() => setOpen(false)}>
                {label}
              </NavLink>
            ))}
            <Link className="small-link" to="/categories">
              {t.categories}
            </Link>
          </nav>
          <SearchBar />
          <label className="language">
            <Globe2 size={19} />
            <span lang={lang}>{languages[lang]}</span>
            <ChevronDown size={15} />
            <select
              aria-label={t.language}
              value={lang}
              onChange={(e) => {
                select(e.target.value as Lang)
                setOpen(false)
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
                {t.parts} {t.headline}
              </p>
              <a className="phone" href={whatsapp(t.hello)} target="_blank" rel="noreferrer">
                <WhatsAppIcon />
                <bdi dir="ltr">{business.display}</bdi>
              </a>
            </div>
            <div>
              <h3>{t.links}</h3>
              {[nav[1], ['/categories', t.categories], ...nav.slice(2)].map(([path, label]) => (
                <Link key={path} to={path}>
                  {label}
                </Link>
              ))}
            </div>
            <div>
              <h3>{t.info}</h3>
              <Link to="/delivery">{t.delivery}</Link>
              <Link to="/returns">{t.returns}</Link>
              <Link to="/faq">{t.faq}</Link>
            </div>
            <BusinessInfo />
          </div>
          <div className="copyright">
            <bdi>© {new Date().getFullYear()} ElectroFetah</bdi> · {t.rights}
          </div>
        </div>
      </footer>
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
