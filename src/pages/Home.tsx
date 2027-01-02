import { Link } from 'react-router-dom'
import {
  Ban,
  Check,
  ClipboardCheck,
  Cpu,
  Store,
  Headset,
  Info,
  LayoutGrid,
  MapPin,
  Microchip,
  PhoneCall,
  ScanSearch,
  ShieldCheck,
  Truck,
  Tv,
  Wifi,
  Wrench,
  Zap,
} from 'lucide-react'
import { useLang } from '../i18n'
import { Chat, Meta, PageTitle, StorePhoto, StoreMap, BusinessInfo } from '../components/Shared'
import { ProductGrid, BrandDirectory } from './Products'
import { items, examples, exampleBoards } from '../catalog'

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

export function TvCard() {
  const { t } = useLang()
  return (
    <article className="feature tv-cat">
      <img src="/images/tv-0.webp" alt="" loading="lazy" />
      <div>
        <Tv />
        <h2>{t.televisions}</h2>
        <p>{t.tvInfo}</p>
        <Link className="text-link" to="/products?category=televisions">
          {t.viewCategory}
        </Link>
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
          <TvCard />
          <BoardCard />
        </div>
        <div className="mt-8">
          <Help />
        </div>
        <ProductGrid title={t.sampleBoards} note={t.sampleBoardNote} items={exampleBoards} />
        <ProductGrid title={t.sampleTVs} note={t.sampleNote} items={examples} />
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

function RepairSpecialties() {
  const { t } = useLang()
  const specialties = [
    { icon: Tv, title: t.specElecT, text: t.specElec },
    { icon: Zap, title: t.specApplianceT, text: t.specAppliance },
    { icon: Cpu, title: t.specDigitalT, text: t.specDigital },
    { icon: Wifi, title: t.specSmartT, text: t.specSmart },
  ]
  return (
    <section className="repair-scope">
      <div className="section-heading">
        <h2>{t.repairScopeTitle}</h2>
        <Chat message={t.repairMessage} variant="secondary">
          {t.repairCta}
        </Chat>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {specialties.map(({ icon: Icon, title, text }) => (
          <article className="panel specialty-card" key={title}>
            <div className="specialty-icon">
              <Icon size={24} />
            </div>
            <h3>{title}</h3>
            <p>{text}</p>
          </article>
        ))}
      </div>
      <p className="scope-note">
        <Ban size={19} />
        <span>{t.noPhonesNote}</span>
      </p>
    </section>
  )
}

function OrderServices() {
  const { t } = useLang()
  const services = [
    { icon: Wrench, title: t.repairTitle, text: t.repairText, path: '/contact' },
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

function InfoCards() {
  const { t } = useLang()
  const cards = [
    { icon: Info, title: t.about, text: t.aboutText, path: '/about' },
    { icon: Truck, title: t.delivery, text: t.shippingText, path: '/delivery' },
    { icon: ShieldCheck, title: t.returns, text: t.returnsText, path: '/returns' },
    { icon: PhoneCall, title: t.contact, text: t.contactText, path: '/contact' },
  ]
  return (
    <section className="info-cards">
      <div className="section-heading">
        <h2>{t.infoTitle}</h2>
        <Link to="/how-to-order">{t.howToOrder}</Link>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map(({ icon: Icon, title, text, path }) => (
          <article className="panel info-card" key={path}>
            <h3>
              <Icon size={22} />
              <Link to={path}>{title}</Link>
            </h3>
            <p>{text}</p>
            <Link className="text-link" to={path}>
              {t.details}
            </Link>
          </article>
        ))}
      </div>
    </section>
  )
}

export default function Home() {
  const { t } = useLang()
  const benefits = [
    { icon: Truck, title: t.truck, text: t.truckHint, path: '/delivery' },
    { icon: ScanSearch, title: t.match, text: t.matchHint, path: '/products?category=motherboards' },
    { icon: ClipboardCheck, title: t.payment, text: t.paymentHint, path: '/how-to-order' },
    { icon: Headset, title: t.support, text: t.supportHint, path: '/contact' },
  ]
  const ticks = [t.tickDelivery, t.tickConfirm, t.tickSupport]
  return (
    <>
      <Meta title={t.parts + ' ' + t.homeSecond} description={t.intro} />
      <section className="hero">
        <img className="hero-photo" src="/images/board.webp" fetchPriority="high" alt="" />
        <div className="wrap">
          <div className="hero-copy">
            <div className="kicker">
              <MapPin size={18} />
              {t.location}
            </div>
            <h1>
              {t.parts} <span>{t.homeSecond}</span>
            </h1>
            <p>{t.intro}</p>
            <div className="actions">
              <Link to="/products" className="btn primary">
                <LayoutGrid size={20} />
                {t.explore}
              </Link>
              <Chat message={t.repairMessage} variant="outline">
                {t.repairCta}
              </Chat>
            </div>
            <ul className="hero-ticks">
              {ticks.map((item) => (
                <li key={item}>
                  <Check size={16} />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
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
        <ProductGrid title={t.sampleTVs} note={t.sampleNote} items={examples} />
        <RepairSpecialties />
        <div className="mt-14">
          <BrandDirectory />
        </div>
        <div className="section-heading mt-10">
          <h2>{t.discover}</h2>
          <Link to="/categories">{t.categories}</Link>
        </div>
        <div className="duo">
          <TvCard />
          <BoardCard />
        </div>
        <ProductGrid title={t.sampleBoards} note={t.sampleBoardNote} items={exampleBoards} />
        <ProductGrid title={t.featured} items={items.filter((p) => p.featured).slice(0, 6)} />
        <OrderServices />
        <InfoCards />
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
