import { useI18n } from '@/lib/i18n'
import { CheckboxField, SelectField, TextField } from '../fields'
import { LOCALE_NAMES } from './general'
import { GeneralSettingsForm } from './SettingsForm'

// Site settings › General: name, logo, language, domain
export function GeneralPage() {
  const { t } = useI18n()
  return (
    <GeneralSettingsForm title={t('site_settings.menu.general')}>
      {({ settings, draft, set, label, help }) => (
        <>
          <TextField
            label={label('tenant', 'site_name')}
            value={draft.siteName}
            onChange={(value) => set('siteName', value)}
          />
          <TextField
            label={label('tenant', 'site_logo')}
            type="url"
            value={draft.siteLogo ?? ''}
            onChange={(value) => set('siteLogo', value || null)}
            placeholder="https://"
          />
          <TextField
            label={label('tenant', 'site_favicon')}
            type="url"
            value={draft.siteFavicon ?? ''}
            onChange={(value) => set('siteFavicon', value || null)}
            placeholder="https://"
          />
          <SelectField
            label={label('tenant_setting', 'brand_display')}
            value={draft.brandDisplay}
            onChange={(value) => set('brandDisplay', value)}
            options={[
              { value: 'name_and_logo', label: help('brand_setting_both') },
              { value: 'name_only', label: help('brand_setting_name') },
              { value: 'logo_only', label: help('brand_setting_logo') },
              { value: 'no_name_no_logo', label: help('brand_setting_none') },
            ]}
          />
          <SelectField
            label={label('tenant', 'locale')}
            value={draft.locale}
            onChange={(value) => set('locale', value)}
            options={settings.availableLocales.map((locale) => ({
              value: locale,
              label: LOCALE_NAMES[locale] ?? locale,
            }))}
          />
          <CheckboxField
            label={label('tenant_setting', 'use_browser_locale')}
            checked={draft.useBrowserLocale}
            onChange={(value) => set('useBrowserLocale', value)}
            help={help('use_browser_locale_help')}
          />
          {settings.multiTenancy && (
            <TextField
              label={label('tenant', 'custom_domain')}
              value={draft.customDomain ?? ''}
              onChange={(value) => set('customDomain', value || null)}
              help={
                draft.customDomain && draft.customDomain !== settings.customDomain
                  ? t('site_settings.general.custom_domain_help', {
                      domain: draft.customDomain,
                      // Any host of this instance works as the CNAME target
                      target: window.location.hostname,
                    })
                  : undefined
              }
            />
          )}
          <CheckboxField
            label={label('tenant_setting', 'show_powered_by')}
            checked={draft.showPoweredBy}
            onChange={(value) => set('showPoweredBy', value)}
          />
        </>
      )}
    </GeneralSettingsForm>
  )
}
