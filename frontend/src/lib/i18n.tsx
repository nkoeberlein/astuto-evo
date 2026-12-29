import { createContext, type ReactNode, use, useMemo } from 'react'
import type { Translations } from '@/api/client'

type Vars = Record<string, string | number>

// Languages written right to left; the layout uses logical CSS properties, so `dir` flips it
const RTL_LANGUAGES = ['ar', 'fa', 'he', 'ur', 'yi', 'ps', 'sd', 'ug', 'dv']

export function textDirection(locale: string): 'rtl' | 'ltr' {
  return RTL_LANGUAGES.includes(locale.split('-')[0]?.toLowerCase() ?? '') ? 'rtl' : 'ltr'
}
export type TFunction = (key: string, vars?: Vars) => string

const pluralRules = new Map<string, Intl.PluralRules>()

function pluralCategory(locale: string, count: number): Intl.LDMLPluralRule {
  let rules = pluralRules.get(locale)
  if (!rules) {
    try {
      rules = new Intl.PluralRules(locale)
    } catch {
      rules = new Intl.PluralRules('en')
    }
    pluralRules.set(locale, rules)
  }
  return rules.select(count)
}

// Picks the plural form for `count`: `one` only for exactly 1 (older `one` texts may
// say "1" literally, while CLDR's `one` also covers 21 in Russian or Serbian), then the
// locale's `few`/`many`/`two`/`zero` form if the translation has one, else `other`.
function pluralForm(
  node: Translations,
  count: number,
  locale: string,
): Translations[string] | undefined {
  if (count === 1) return node.one ?? node.other
  const category = pluralCategory(locale, count)
  return (category !== 'one' ? node[category] : undefined) ?? node.other
}

// Looks up a dotted key in Rails-style translations: %{name} interpolation,
// pluralization via `count`. Missing keys return the key itself.
export function translate(
  translations: Translations,
  key: string,
  vars?: Vars,
  locale = 'en',
): string {
  let node: string | Translations | undefined = translations
  for (const part of key.split('.')) {
    node = typeof node === 'object' ? node[part] : undefined
  }

  if (typeof node === 'object' && vars?.count !== undefined) {
    node = pluralForm(node, Number(vars.count), locale)
  }
  if (typeof node !== 'string') return key

  return node.replace(/%\{(\w+)\}/g, (match, name: string) =>
    vars?.[name] !== undefined ? String(vars[name]) : match,
  )
}

type I18n = { locale: string; t: TFunction }

const I18nContext = createContext<I18n | null>(null)

export function I18nProvider(props: {
  locale: string
  translations: Translations
  children: ReactNode
}) {
  const { locale, translations, children } = props
  const value = useMemo<I18n>(
    () => ({ locale, t: (key, vars) => translate(translations, key, vars, locale) }),
    [locale, translations],
  )
  return <I18nContext value={value}>{children}</I18nContext>
}

export function useI18n(): I18n {
  const i18n = use(I18nContext)
  if (!i18n) throw new Error('useI18n must be used inside <I18nProvider>')
  return i18n
}
