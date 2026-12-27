import { Link } from 'react-router-dom'
import {
  Boxes,
  ClipboardCheck,
  Store,
  Headset,
  HousePlug,
  LayoutGrid,
  MapPin,
  Microchip,
  ScanSearch,
  Truck,
  Wrench,
} from 'lucide-react'
import { useLang } from '../i18n'
import { Chat, Meta, PageTitle, StorePhoto, StoreMap, BusinessInfo } from '../components/Shared'
import { ProductGrid, BrandDirectory } from './Products'
import { items, examples } from '../catalog'
import { filterProducts } from '../domain'

export function BoardCard() {
  const { t } = useLang()
  return (
    <article className="feature board">
      <img src="/images/board.webp" alt="" loading="lazy" />
      <div>
        <Microchip />
        <h2>{t.motherboards}</h2>
        <p>{t.boardInfo}</p>
        <div className="flex flex-wrap gap-x-5 gap-y-3">
          <Link className="text-link" to="/products?category=motherboards">
            {t.viewCategory}
          </Link>
          <Link className="text-link" to="/products?category=motherboards&brand=Samsung">
            {t.samsungBoards}
          </Link>
        </div>
      </div>
    </article>
  )
}
export function Categories() {
  const { t } = useLang()
  return (
    <>
      <PageTitle title={t.categories} />
      <div className="wrap section">
        <BrandDirectory />
        <div className="duo">
          <BoardCard />
          <Help />
        </div>
        <ProductGrid title={t.sampleTVs} items={examples} />
      </div>
    </>
  )
}
export function Help() {
  const { t } = useLang()
  return (
    <div className="help">
      <h2>{t.help}</h2>
      <p>{t.helpText}</p>
      <Chat message={t.inquiry} />
    </div>
  )
}
function OrderServices() {
  const { t } = useLang()
  const services = [
    { icon: Boxes, title: t.bulk, text: t.bulkText, path: '/products' },
    { icon: ClipboardCheck, title: t.payment, text: t.paymentText, path: '/delivery#payment' },
    { icon: Store, title: t.pickup, text: t.pickupText, path: '/delivery#pickup' },
  ]
  return (
    <section className="orders">
      <div className="section-heading">
        <h2>{t.servicesTitle}</h2>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        {services.map(({ icon: Icon, title, text, path }) => (
          <article key={path}>
            <h3>
              <Icon size={25} />
              <Link className="text-link" to={path}>
                {title}
              </Link>
            </h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  const { t, lang } = useLang()
  const benefits = [
    { icon: ScanSearch, title: t.match, text: t.matchHint, path: '/products?category=motherboards' },
    { icon: HousePlug, title: t.expert, text: t.area, path: '/home-repair' },
    { icon: Truck, title: t.truck, text: t.truckHint, path: '/delivery' },
    { icon: Headset, title: t.support, text: t.supportHint, path: '/contact' },
  ]
  return (
    <>
      <Meta title={t.boardTitle + ' ' + t.homeSecond} description={t.intro} />
      <section className="hero">
        <img className="hero-photo" src="/images/board.webp" fetchPriority="high" alt="" />
        <div className="wrap">
          <div className="hero-copy">
            <div className="kicker">
              <MapPin size={18} />
              {t.location}
            </div>
            <h1>
              {t.boardTitle} <span>{t.homeSecond}</span>
            </h1>
            <p>{t.intro}</p>
            <div className="actions">
              <Link to="/products" className="btn primary">
                <LayoutGrid size={20} />
                {t.explore}
              </Link>
              <Link to="/home-repair" className="btn outline">
                <Wrench size={20} />
                {t.book}
              </Link>
            </div>
          </div>
        </div>
      </section>
      <div className="benefits">
        <div className="wrap">
          {benefits.map(({ icon: Icon, title, text, path }) => (
            <Link key={path} to={path}>
              <Icon strokeWidth={1.8} />
              <div>
                <strong>{title}</strong>
                <p>{text}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
      <div className="wrap section">
        <BrandDirectory />
        <ProductGrid title={t.sampleTVs} items={examples} />
        <div className="section-heading mt-14">
          <h2>{t.discover}</h2>
          <Link to="/categories">{t.categories}</Link>
        </div>
        <div className="duo">
          <BoardCard />
          <article className="feature visit">
            <img src="/images/visit.webp" alt="" loading="lazy" />
            <div>
              <Wrench />
              <h2>{t.service}</h2>
              <p>{t.visitInfo}</p>
              <Link className="text-link" to="/home-repair">
                {t.book}
              </Link>
            </div>
          </article>
        </div>
        <ProductGrid title={t.featured} items={items.filter((p) => p.featured).slice(0, 4)} />
        <ProductGrid
          title={t.latest}
          items={filterProducts(items, new URLSearchParams(), lang).slice(0, 4)}
        />
        <OrderServices />
      </div>
      <section className="wrap store-visit">
        <div className="section-heading">
          <h2>{t.store}</h2>
        </div>
        <div className="store-media">
          <StorePhoto />
          <StoreMap />
        </div>
        <BusinessInfo />
      </section>
      <section className="why">
        <div className="wrap duo">
          <div>
            <h2>{t.why}</h2>
            <p>{t.whyText}</p>
          </div>
          <Help />
        </div>
      </section>
    </>
  )
}
