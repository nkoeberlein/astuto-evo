import { describe, expect, it } from 'vitest'
import { SETTINGS_PAGES } from './menu'

// File names only: the loaders are never called
const routeFiles = Object.keys(import.meta.glob('../../routes/site_settings/*.tsx'))
  .map((path) => path.split('/').pop()?.replace('.tsx', ''))
  .sort()

describe('site settings menu', () => {
  it('lists every page once', () => {
    expect(new Set(SETTINGS_PAGES).size).toBe(SETTINGS_PAGES.length)
  })

  it('has a route for every page and a page for every route', () => {
    expect([...SETTINGS_PAGES].sort()).toEqual(routeFiles)
  })
})
