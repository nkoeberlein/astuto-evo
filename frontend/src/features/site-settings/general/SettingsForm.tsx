import { useSuspenseQuery } from '@tanstack/react-query'
import { useBlocker } from '@tanstack/react-router'
import { type ReactNode, useState } from 'react'
import type { GeneralSettings } from '@/api/client'
import { useUpdateGeneralSettings } from '@/api/mutations'
import { generalSettingsQuery } from '@/api/queries'
import { FormError } from '@/components/FormError'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'
import { SettingsSection } from '../fields'
import {
  changedFields,
  draftFromSettings,
  formatCustomLinks,
  type GeneralDraft,
  parseCustomLinks,
} from './general'

// What a page of the general settings gets to render its fields
export type GeneralForm = {
  settings: GeneralSettings
  draft: GeneralDraft
  set: <K extends keyof GeneralDraft>(key: K, value: GeneralDraft[K]) => void
  label: (model: 'tenant' | 'tenant_setting', field: string) => string
  help: (key: string) => string
  linksText: string
  setLinksText: (text: string) => void
}

// One page of the general settings (General, Header, Access, ...): all of them edit the same
// record through GET/PATCH /api/app/v1/site_settings/general, each shows a part of its fields.
// Saving sends only the changed fields.
export function GeneralSettingsForm(props: {
  title: string
  children: (form: GeneralForm) => ReactNode
}) {
  const { data: settings } = useSuspenseQuery(generalSettingsQuery)
  const save = useUpdateGeneralSettings()
  // Remount with fresh state whenever the saved settings change
  return <FormBody key={JSON.stringify(settings)} {...props} settings={settings} save={save} />
}

function FormBody(props: {
  title: string
  children: (form: GeneralForm) => ReactNode
  settings: GeneralSettings
  save: ReturnType<typeof useUpdateGeneralSettings>
}) {
  const { settings, save } = props
  const { t } = useI18n()
  const original = draftFromSettings(settings)
  const [draft, setDraft] = useState<GeneralDraft>(original)
  const [linksText, setLinksText] = useState(formatCustomLinks(settings.customLinks))

  const current = { ...draft, customLinks: parseCustomLinks(linksText) }
  const changes = changedFields(original, current)
  const dirty =
    Object.keys(changes).length > 0 || linksText !== formatCustomLinks(settings.customLinks)

  useBlocker({
    shouldBlockFn: () => dirty && !window.confirm(t('common.unsaved_changes')),
    enableBeforeUnload: dirty,
  })

  const form: GeneralForm = {
    settings,
    draft,
    set: (key, value) => setDraft((prev) => ({ ...prev, [key]: value })),
    label: (model, field) => t(`activerecord.attributes.${model}.${field}`),
    help: (key) => t(`site_settings.general.${key}`),
    linksText,
    setLinksText,
  }

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault()
        if (Object.keys(changes).length > 0) save.mutate(changes)
      }}
    >
      <SettingsSection title={props.title}>{props.children(form)}</SettingsSection>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={!dirty || save.isPending}>
          {t('common.buttons.update')}
        </Button>
        <span className="text-sm text-muted-foreground" aria-live="polite">
          {save.isPending
            ? t('common.loading')
            : dirty
              ? t('site_settings.info_box.dirty')
              : save.isSuccess
                ? t('site_settings.info_box.up_to_date')
                : null}
        </span>
        <FormError error={save.error} />
      </div>
    </form>
  )
}
