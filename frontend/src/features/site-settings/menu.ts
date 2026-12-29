// Menu of the site settings: groups of pages, in this order. Every page is a route
// /site_settings/<page> (routes/site_settings/<page>.tsx) and needs a Rails route (config/routes.rb).
export const SETTINGS_MENU = [
  { group: 'space', pages: ['general', 'header', 'appearance', 'emails'] },
  { group: 'feedback', pages: ['boards', 'board_display', 'post_statuses', 'tags', 'roadmap'] },
  {
    group: 'access',
    pages: ['access', 'moderation', 'authentication', 'invitations', 'audit_log'],
  },
  { group: 'integrations', pages: ['webhooks', 'widget'] },
] as const

export type SettingsPage = (typeof SETTINGS_MENU)[number]['pages'][number]

export const SETTINGS_PAGES: readonly SettingsPage[] = SETTINGS_MENU.flatMap((entry) => entry.pages)
