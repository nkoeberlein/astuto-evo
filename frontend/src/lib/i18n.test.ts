import { describe, expect, it } from 'vitest'
import { textDirection, translate } from './i18n'

const translations = {
  board: { sort_by_box: { newest: 'Newest' } },
  post: { greeting: 'Hello %{name}' },
  time: { days: { one: '1 day ago', other: '%{count} days ago' } },
}

describe('translate', () => {
  it('looks up nested keys', () => {
    expect(translate(translations, 'board.sort_by_box.newest')).toBe('Newest')
  })

  it('interpolates Rails-style variables', () => {
    expect(translate(translations, 'post.greeting', { name: 'Ada' })).toBe('Hello Ada')
  })

  it('pluralizes with count', () => {
    expect(translate(translations, 'time.days', { count: 1 })).toBe('1 day ago')
    expect(translate(translations, 'time.days', { count: 3 })).toBe('3 days ago')
  })

  it('uses the few and many forms of the locale', () => {
    const cs = {
      send: {
        one: 'Odeslat pozvánku',
        few: 'Odeslat %{count} pozvánky',
        other: 'Odeslat %{count} pozvánek',
      },
    }
    expect(translate(cs, 'send', { count: 1 }, 'cs')).toBe('Odeslat pozvánku')
    expect(translate(cs, 'send', { count: 3 }, 'cs')).toBe('Odeslat 3 pozvánky')
    expect(translate(cs, 'send', { count: 7 }, 'cs')).toBe('Odeslat 7 pozvánek')
  })

  it('keeps one for exactly 1 and falls back to other', () => {
    const ru = { posts: { one: '1 пост', other: '%{count} постов' } }
    // CLDR puts 21 in "one" for Russian; the one text may say "1", so 21 takes other
    expect(translate(ru, 'posts', { count: 21 }, 'ru')).toBe('21 постов')
    expect(translate(translations, 'time.days', { count: 3 }, 'xx-invalid-locale')).toBe(
      '3 days ago',
    )
  })

  it('returns the key when a translation is missing', () => {
    expect(translate(translations, 'board.missing')).toBe('board.missing')
    expect(translate(translations, 'board.sort_by_box')).toBe('board.sort_by_box')
  })
})

describe('textDirection', () => {
  it('knows right-to-left languages, also with a region', () => {
    expect(textDirection('ar')).toBe('rtl')
    expect(textDirection('he-IL')).toBe('rtl')
    expect(textDirection('de')).toBe('ltr')
    expect(textDirection('zh-CN')).toBe('ltr')
  })
})
