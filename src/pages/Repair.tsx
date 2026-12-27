import { useState, type FormEvent } from 'react'
import { CalendarCheck, MapPin } from 'lucide-react'
import { useLang } from '../i18n'
import { PageTitle, WhatsAppIcon } from '../components/Shared'
import { bookingMessage, fields, optional, today, validate, whatsapp, type RequestData } from '../domain'

export default function Repair() {
  const { t } = useLang()
  const [errors, setErrors] = useState<ReturnType<typeof validate>>({})
  const [ready, setReady] = useState(false)
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const data = Object.fromEntries(new FormData(e.currentTarget)) as RequestData
    const issues = validate(data)
    setErrors(issues)
    const first = fields.find((f) => issues[f])
    if (first) {
      document.getElementById(first)?.focus()
      return
    }
    setReady(true)
    window.open(whatsapp(bookingMessage(data, t)), '_blank', 'noopener,noreferrer')
  }
  return (
    <>
      <PageTitle title={t.service} description={t.repairIntro} />
      <div className="wrap section repair-layout">
        <aside>
          <img className="rounded-2xl" src="/images/visit.webp" alt={t.service} />
          <p>{t.repairIntro}</p>
          <h3>
            <MapPin size={21} />
            {t.area}
          </h3>
          <p>{t.coverage}</p>
          <a className="text-link" href="#booking">
            {t.book}
          </a>
        </aside>
        <form className="panel booking" id="booking" onSubmit={submit} noValidate>
          <h2>{t.form}</h2>
          <p>{t.formHint}</p>
          <div className="field-grid">
            {fields.map((f) => {
              const issue = errors[f]
              const props = {
                id: f,
                name: f,
                required: !optional(f),
                'aria-invalid': !!issue,
                'aria-describedby': issue ? f + '-error' : undefined,
                onChange: () => {
                  setErrors({ ...errors, [f]: undefined })
                  setReady(false)
                },
              }
              return (
                <label key={f} className={['problem', 'date', 'extra'].includes(f) ? 'wide' : ''}>
                  <span>
                    {t[f]} {optional(f) && <small>({t.optional})</small>}
                  </span>
                  {f === 'problem' || f === 'extra' ? (
                    <textarea
                      rows={f === 'problem' ? 3 : 2}
                      {...props}
                      maxLength={f === 'problem' ? 500 : 250}
                    />
                  ) : (
                    <input
                      {...props}
                      type={f === 'phone' ? 'tel' : f === 'date' ? 'date' : 'text'}
                      min={f === 'date' ? today() : undefined}
                      maxLength={80}
                      autoComplete={
                        f === 'name'
                          ? 'name'
                          : f === 'phone'
                            ? 'tel'
                            : f === 'city'
                              ? 'address-level2'
                              : 'off'
                      }
                    />
                  )}
                  {issue && (
                    <small className="error" role="alert" id={f + '-error'}>
                      {t[issue]}
                    </small>
                  )}
                  {f === 'date' && issue !== 'friday' && <small>{t.friday}</small>}
                </label>
              )
            })}
          </div>
          <button className="btn primary w-full" type="submit">
            <WhatsAppIcon />
            {t.submit}
          </button>
          <p role="status" className={ready ? 'ready' : ''}>
            {ready && <CalendarCheck />}
            {ready ? t.ready : t.confirm}
          </p>
        </form>
      </div>
    </>
  )
}
