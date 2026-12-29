import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Minus, Plus, ShoppingBag, Trash2 } from 'lucide-react'
import { useCart } from '../cart'
import { useLang } from '../i18n'
import { formatMAD, orderMessage } from '../domain'
import { Chat, PageTitle } from '../components/Shared'

export default function Cart() {
  const { lines, setQuantity, remove } = useCart()
  const { lang, t } = useLang()
  const [city, setCity] = useState('')
  const [notes, setNotes] = useState('')

  const priced = lines.filter((l) => l.product.priceMAD !== null && !l.product.example)
  const subtotal = priced.reduce((sum, l) => sum + (l.product.priceMAD || 0) * l.quantity, 0)
  const message = orderMessage(lines, city, notes, lang, t)

  return (
    <>
      <PageTitle title={t.cart} description={t.orderNote} />
      <div className="wrap section">
        {lines.length === 0 ? (
          <div className="empty">
            <ShoppingBag size={56} strokeWidth={1.45} />
            <h2>{t.cartEmpty}</h2>
            <p>{t.cartEmptyHint}</p>
            <Link className="btn primary" to="/products">
              {t.explore}
            </Link>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-list">
              {lines.map(({ product, quantity }) => (
                <article className="panel cart-item" key={product.slug}>
                  <Link className="cart-thumb" to={'/products/' + product.slug}>
                    <img src={product.images[0]} alt={product.name[lang]} />
                  </Link>
                  <div className="cart-meta">
                    <p className="cart-ref">
                      <bdi>{product.brand + ' · ' + product.reference}</bdi>
                    </p>
                    <h3>
                      <Link to={'/products/' + product.slug}>{product.name[lang]}</Link>
                    </h3>
                    <strong className="cart-price">
                      {product.priceMAD === null || product.example
                        ? t.price
                        : formatMAD(product.priceMAD * quantity, lang)}
                    </strong>
                  </div>
                  <div className="cart-controls">
                    <div className="qty-stepper compact">
                      <button
                        type="button"
                        aria-label={t.decrease + ' · ' + product.name[lang]}
                        onClick={() => setQuantity(product.slug, quantity - 1)}
                        disabled={quantity <= 1}
                      >
                        <Minus size={15} />
                      </button>
                      <input
                        type="number"
                        min={1}
                        value={quantity}
                        aria-label={t.quantity + ' · ' + product.name[lang]}
                        onChange={(e) => setQuantity(product.slug, +e.target.value)}
                      />
                      <button
                        type="button"
                        aria-label={t.increase + ' · ' + product.name[lang]}
                        onClick={() => setQuantity(product.slug, quantity + 1)}
                      >
                        <Plus size={15} />
                      </button>
                    </div>
                    <button
                      type="button"
                      className="cart-remove"
                      onClick={() => remove(product.slug)}
                      aria-label={t.remove + ' · ' + product.name[lang]}
                    >
                      <Trash2 size={18} />
                      <span>{t.remove}</span>
                    </button>
                  </div>
                </article>
              ))}
              <Link className="text-link mt-2" to="/products">
                {t.continueShopping}
              </Link>
            </div>
            <aside className="panel cart-summary">
              <h2>{subtotal > 0 ? t.subtotal : t.payment}</h2>
              {subtotal > 0 && <strong className="cart-total">{formatMAD(subtotal, lang)}</strong>}
              <p className="cart-hint">{subtotal > 0 ? t.subtotalHint : t.paymentText}</p>
              <div className="field-grid">
                <label className="wide">
                  <span>{t.city}</span>
                  <input
                    maxLength={90}
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    autoComplete="address-level2"
                  />
                </label>
                <label className="wide">
                  <span>{t.notes}</span>
                  <textarea
                    rows={3}
                    maxLength={250}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                  />
                </label>
              </div>
              <Chat message={message}>{t.sendOrder}</Chat>
              <p className="cart-note">{t.orderNote}</p>
            </aside>
          </div>
        )}
      </div>
    </>
  )
}
