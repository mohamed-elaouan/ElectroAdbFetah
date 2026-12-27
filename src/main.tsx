import { StrictMode, Suspense, lazy } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import '@fontsource-variable/cairo'
import '@fontsource-variable/manrope'
import './style.css'
import { LocaleProvider, useLang } from './i18n'
import Layout from './components/Layout'
import Home, { Categories } from './pages/Home'
import { Detail, Products, Missing } from './pages/Products'

const Repair = lazy(() => import('./pages/Repair'))
const Info = lazy(() => import('./pages/Info'))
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
          <Route path="/home-repair" element={<Repair />} />
          {(['about', 'contact', 'faq', 'delivery', 'returns'] as const).map((page) => (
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
        <App />
      </LocaleProvider>
    </BrowserRouter>
  </StrictMode>,
)
