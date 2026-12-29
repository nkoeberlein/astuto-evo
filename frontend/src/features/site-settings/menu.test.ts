import { describe, expect, it } from 'vitest'
import routes from '../../../../config/routes.rb?raw'
import { SETTINGS_PAGES } from './menu'

// File names only: the loaders are never called
const routeFiles = Object.keys(import.meta.glob('../../routes/site_settings/*.tsx'))
  .map((path) => path.split('/').pop()?.replace('.tsx', ''))
  .sort()

// The list of settings pages in config/routes.rb: %w[general header ...].each do |section|
function railsPages(): string[] {
  const match = routes.match(/%w\[([^\]]*)\]\.each do \|section\|\s*get "\/site_settings\//)
  return (match?.[1] ?? '').split(/\s+/).filter(Boolean).sort()
}

describe('site settings menu', () => {
  it('lists every page once', () => {
    expect(new Set(SETTINGS_PAGES).size).toBe(SETTINGS_PAGES.length)
  })

  it('has a route for every page and a page for every route', () => {
    expect([...SETTINGS_PAGES].sort()).toEqual(routeFiles)
  })

  it('has a Rails route for every page, so reloading a page works', () => {
    expect(railsPages()).toEqual([...SETTINGS_PAGES].sort())
  })
})
