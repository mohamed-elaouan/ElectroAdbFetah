import { Link } from 'react-router-dom'
import { CheckCircle2, LayoutGrid, ShoppingBag } from 'lucide-react'
import { useLang } from '../i18n'
import { Chat, PageTitle } from '../components/Shared'

export default function HowToOrder() {
  const { t } = useLang()
  const steps = [
    [t.step1T, t.step1],
    [t.step2T, t.step2],
    [t.step3T, t.step3],
    [t.step4T, t.step4],
    [t.step5T, t.step5],
  ]
  const ticks = [t.tickDelivery, t.tickConfirm, t.tickSupport, t.tickPickup]

  return (
    <>
      <PageTitle title={t.howToOrder} description={t.howIntro} />
      <div className="wrap section">
        <p className="how-intro">{t.howIntro}</p>
        <ol className="step-grid">
          {steps.map(([title, body], index) => (
            <li className="panel step-card" key={title}>
              <span className="step-num" aria-hidden="true">
                {index + 1}
              </span>
              <h2>{title}</h2>
              <p>{body}</p>
            </li>
          ))}
        </ol>
        <ul className="ticks-bar">
          {ticks.map((item) => (
            <li key={item}>
              <CheckCircle2 size={20} />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <div className="actions mt-8">
          <Link to="/products" className="btn primary">
            <LayoutGrid size={20} />
            {t.explore}
          </Link>
          <Link to="/cart" className="btn secondary">
            <ShoppingBag size={20} />
            {t.viewCart}
          </Link>
          <Chat message={t.hello} variant="secondary" />
        </div>
      </div>
    </>
  )
}
