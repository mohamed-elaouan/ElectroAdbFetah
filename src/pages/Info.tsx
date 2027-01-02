import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Ban, ChevronDown, FileText, ShieldCheck, Truck } from 'lucide-react'
import { business, whatsapp } from '../domain'
import { useLang } from '../i18n'
import { BusinessInfo, Chat, PageTitle, StorePhoto, StoreMap, WhatsAppIcon } from '../components/Shared'

type InfoPage = 'about' | 'contact' | 'faq' | 'returns' | 'delivery' | 'warranty' | 'privacy' | 'terms'

export default function Info({ page }: { page: InfoPage }) {
  const { t } = useLang()
  const { hash } = useLocation()
  useEffect(() => {
    if (page === 'delivery' && ['#pickup', '#payment'].includes(hash)) {
      document.getElementById(hash.slice(1))?.scrollIntoView()
    }
  }, [page, hash])
  const copy: Record<InfoPage, string> = {
    about: t.aboutText,
    contact: t.contactText,
    returns: t.returnsText,
    warranty: t.returnsText,
    delivery: t.shippingText,
    faq: t.helpText,
    privacy: t.privacyText,
    terms: t.termsText,
  }
  const questions = [
    [t.qDevices, t.devicesFaq],
    [t.qRepair, t.noRepair],
    [t.qTvs, t.tvsFaq],
    [t.qModel, t.helpText],
    [t.qMatch, t.matchText],
    [t.qOrder, t.bulkText],
    [t.qPayment, t.paymentText],
    [t.qDelivery, t.shippingText],
    [t.qPickup, t.pickupText],
    [t.qWarranty, t.returnsText],
  ]
  const Icon =
    page === 'delivery'
      ? Truck
      : page === 'returns' || page === 'warranty'
        ? ShieldCheck
        : FileText
  const showIcon = ['delivery', 'returns', 'warranty', 'privacy', 'terms'].includes(page)
  const paragraphs = copy[page].split('\n\n')

  return (
    <>
      <PageTitle title={t[page]} description={paragraphs[0]} />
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
              {page === 'contact' && <h2 className="mb-4">ElectroAbdFetah</h2>}
              {showIcon && <Icon className="mb-6 text-amber-700" size={44} />}
              {page === 'delivery' && <h2 className="mb-3">{t.truck}</h2>}
              {paragraphs.map((text, i) => (
                <p key={i} className={i > 0 ? 'mt-4' : undefined}>
                  {text}
                </p>
              ))}
              {page === 'about' && (
                <p className="scope-note mt-6">
                  <Ban size={19} />
                  <span>{t.noPhonesNote}</span>
                </p>
              )}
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
          <div className="actions mt-7">
            <Chat message={t.hello + ' ' + t[page]} />
            {(page === 'contact' || page === 'faq') && (
              <Chat message={t.repairMessage} variant="secondary">
                {t.repairCta}
              </Chat>
            )}
          </div>
        </article>
        <aside className="panel">
          {(page === 'about' || page === 'contact') && <StoreMap />}
          <BusinessInfo />
          <h3 className="mt-6">{t.wa}</h3>
          <div className="info-phones">
            {business.phones.map(({ phone, display }) => (
              <a
                key={phone}
                className="info-phone"
                href={whatsapp(t.hello, phone)}
                target="_blank"
                rel="noreferrer"
              >
                <WhatsAppIcon size={18} />
                <bdi dir="ltr">{display}</bdi>
              </a>
            ))}
          </div>
        </aside>
      </div>
    </>
  )
}
