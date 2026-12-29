import { Link } from '@tanstack/react-router'
import type { ReactNode } from 'react'
import { useI18n } from '@/lib/i18n'
import { SETTINGS_MENU } from './menu'

const itemClass =
  'flex items-center justify-between gap-2 whitespace-nowrap rounded-lg px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground'

export function SiteSettingsLayout({ children }: { children: ReactNode }) {
  const { t } = useI18n()

  return (
    <div className="mx-auto grid max-w-5xl gap-6 md:grid-cols-[13rem_1fr]">
      <nav aria-label={t('site_settings.menu.title')} className="min-w-0 space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight">{t('site_settings.menu.title')}</h1>
        {/* Small screens: one row that scrolls sideways; from md: groups with a heading */}
        <div className="-mx-1 flex gap-1 overflow-x-auto md:flex-col md:gap-5 md:overflow-visible">
          {SETTINGS_MENU.map((entry) => {
            const headingId = `site-settings-group-${entry.group}`
            return (
              <section
                key={entry.group}
                aria-labelledby={headingId}
                className="relative md:space-y-1"
              >
                <h2
                  id={headingId}
                  className="sr-only text-xs font-medium text-muted-foreground md:not-sr-only md:px-3"
                >
                  {t(`site_settings.menu.groups.${entry.group}`)}
                </h2>
                <ul className="flex gap-1 md:flex-col">
                  {entry.pages.map((page) => (
                    <li key={page}>
                      <Link
                        to={`/site_settings/${page}`}
                        className={itemClass}
                        activeProps={{
                          className:
                            'bg-primary/10 font-semibold text-primary ring-1 ring-primary/20',
                        }}
                      >
                        {t(`site_settings.menu.${page}`)}
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      </nav>
      <div className="min-w-0">{children}</div>
    </div>
  )
}
