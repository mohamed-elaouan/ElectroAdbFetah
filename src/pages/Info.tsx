import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { ChevronDown, Truck, ClipboardCheck } from 'lucide-react'
import { business } from '../domain'
import { useLang } from '../i18n'
import { BusinessInfo, Chat, PageTitle, StorePhoto, StoreMap } from '../components/Shared'

export default function Info({ page }: { page: 'about' | 'contact' | 'faq' | 'returns' | 'delivery' }) {
  const { t } = useLang()
  const { hash } = useLocation()
  useEffect(() => {
    if (page === 'delivery' && ['#pickup', '#payment'].includes(hash)) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
    }
  }, [page, hash])
  const copy = {
    about: t.aboutText,
    contact: t.contactText,
    returns: t.returnsText,
    delivery: t.shippingText,
    faq: t.helpText,
  }
  const questions = [
    [t.qModel, t.helpText],
    [t.qMatch, t.matchText],
    [t.qOrder, t.bulkText],
    [t.qPayment, t.paymentText],
    [t.qPickup, t.pickupText],
    [t.qVisit, t.confirm],
    [t.qDelivery, t.shippingText],
    [t.qReturn, t.returnsText],
  ]
  const Icon = page === 'delivery' ? Truck : ClipboardCheck
  return (
    <>
      <PageTitle title={t[page]} description={copy[page]} />
      <div className="wrap section info-layout">
        <article>
          {page === 'faq' ? (
            questions.map(([q, a]) => (
              <details key={q}>
                <summary>
                  {q}
                  <ChevronDown />
                </summary>
                <p>{a}</p>
              </details>
            ))
          ) : (
            <>
              {(page === 'about' || page === 'contact') && (
                <div className="mb-7">
                  <StorePhoto />
                </div>
              )}
              {page === 'contact' && <h2 className="mb-4">ElectroFetah</h2>}
              {(page === 'delivery' || page === 'returns') && (
                <Icon className="mb-6 text-amber-700" size={44} />
              )}
              {page === 'delivery' && <h2 className="mb-3">{t.truck}</h2>}
              <p>{copy[page]}</p>
              {page === 'delivery' && (
                <>
                  <h2 className="mt-8 mb-3" id="pickup">
                    {t.pickup}
                  </h2>
                  <p>{t.pickupText}</p>
                  <a className="text-link" href={business.map} target="_blank" rel="noreferrer">
                    {t.openMap}
                  </a>
                  <h2 className="mt-8 mb-3" id="payment">
                    {t.payment}
                  </h2>
                  <p>{t.paymentText}</p>
                </>
              )}
            </>
          )}
          <div className="mt-7">
            <Chat message={t.hello + ' ' + t[page]} />
          </div>
        </article>
        <aside className="panel">
          {(page === 'about' || page === 'contact') && <StoreMap />}
          <BusinessInfo />
          <h3 className="mt-6">{t.wa}</h3>
          <bdi dir="ltr">{business.display}</bdi>
        </aside>
      </div>
    </>
  )
}
