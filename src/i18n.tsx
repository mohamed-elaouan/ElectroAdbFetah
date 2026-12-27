import { useState, createContext, useContext, useLayoutEffect, type ReactNode } from 'react'
import ar from './locales/ar.json'
import fr from './locales/fr.json'
import en from './locales/en.json'
import { languages, type Lang } from './domain'

const messages: Record<Lang, typeof ar> = { ar, fr, en }
const Locale = createContext<{ lang: Lang; t: typeof ar; select: (value: Lang) => void } | null>(null)
export const useLang = () => useContext(Locale)!
export function LocaleProvider({ children }: { children: ReactNode }) {
  const [lang, select] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem('ef-language')
      if (saved && Object.hasOwn(languages, saved)) return saved as Lang
    } catch {
      /* Storage is optional. */
    }
    return 'ar'
  })
  useLayoutEffect(() => {
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
    try {
      localStorage.setItem('ef-language', lang)
    } catch {
      /* Keep in memory. */
    }
  }, [lang])
  return <Locale.Provider value={{ lang, t: messages[lang], select }}>{children}</Locale.Provider>
}
