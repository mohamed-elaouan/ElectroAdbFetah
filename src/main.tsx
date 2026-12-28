import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import '@fontsource-variable/cairo'
import '@fontsource-variable/manrope'
import './style.css'
import { LocaleProvider, useLang } from './i18n'
import { CartProvider } from './cart'
import Layout from './components/Layout'
import Home, { Categories } from './pages/Home'
import { Detail, Products, Missing } from './pages/Products'

const Info = lazy(() => import('./pages/Info'))
const Cart = lazy(() => import('./pages/Cart'))
const HowToOrder = lazy(() => import('./pages/HowToOrder'))

const infoPages = ['about', 'contact', 'faq', 'delivery', 'returns', 'warranty', 'privacy', 'terms'] as const

function App() {
  const { t } = useLang()
  return (
    <Layout>
      <Suspense
        fallback={
          <div role="status" className="empty">
            {t.loading}
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/products" element={<Products />} />
          <Route path="/categories" element={<Categories />} />
          <Route path="/products/:slug" element={<Detail />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/how-to-order" element={<HowToOrder />} />
          <Route path="/home-repair" element={<Navigate to="/delivery" replace />} />
          {infoPages.map((page) => (
            <Route key={page} path={'/' + page} element={<Info page={page} />} />
          ))}
          <Route path="*" element={<Missing />} />
        </Routes>
      </Suspense>
    </Layout>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <LocaleProvider>
        <CartProvider>
          <App />
        </CartProvider>
      </LocaleProvider>
    </BrowserRouter>
  </StrictMode>,
)
