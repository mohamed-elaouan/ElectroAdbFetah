import { ChevronDown, Truck, ClipboardCheck } from 'lucide-react'
import { business } from '../domain'
import { useLang } from '../i18n'
import { BusinessInfo, Chat, PageTitle } from '../components/Shared'

export default function Info({ page }: { page: 'about' | 'contact' | 'faq' | 'returns' | 'delivery' }) {
  const { t } = useLang()
  const copy = {
    about: t.aboutText,
    contact: t.contactText,
    returns: t.returnsText,
    delivery: t.shippingText,
    faq: t.helpText,
  }
  const questions = [
    [t.qModel, t.helpText],
    [t.qOrder, t.requestHint],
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
              {page === 'about' && (
                <img className="rounded-2xl mb-7" src="/images/visit.webp" alt={t.service} />
              )}
              {page === 'contact' && <h2 className="mb-4">ElectroFetah</h2>}
              {(page === 'delivery' || page === 'returns') && (
                <Icon className="mb-6 text-amber-700" size={44} />
              )}
              <p>{copy[page]}</p>
            </>
          )}
          <div className="mt-7">
            <Chat message={t.hello + ' ' + t[page]} />
          </div>
        </article>
        <aside className="panel">
          <BusinessInfo />
          <h3 className="mt-6">{t.wa}</h3>
          <bdi dir="ltr">{business.display}</bdi>
        </aside>
      </div>
    </>
  )
}
