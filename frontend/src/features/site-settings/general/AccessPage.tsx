import { useI18n } from '@/lib/i18n'
import { CheckboxField } from '../fields'
import { GeneralSettingsForm } from './SettingsForm'

// Site settings › Access and privacy: who may look in and sign up, 2FA, Gravatar
export function AccessPage() {
  const { t } = useI18n()
  return (
    <GeneralSettingsForm title={t('site_settings.menu.access')}>
      {({ draft, set, label, help }) => (
        <>
          <CheckboxField
            label={label('tenant_setting', 'is_private')}
            checked={draft.isPrivate}
            onChange={(value) => set('isPrivate', value)}
            help={help('is_private_help')}
          />
          <CheckboxField
            label={label('tenant_setting', 'require_user_approval')}
            checked={draft.requireUserApproval}
            onChange={(value) => set('requireUserApproval', value)}
            help={help('require_user_approval_help')}
          />
          <CheckboxField
            label={label('tenant_setting', 'login_only_with_oauth')}
            checked={draft.loginOnlyWithOauth}
            onChange={(value) => set('loginOnlyWithOauth', value)}
            help={help('login_only_with_oauth_help')}
          />
          <CheckboxField
            label={label('tenant_setting', 'require_two_factor_for_staff')}
            checked={draft.requireTwoFactorForStaff}
            onChange={(value) => set('requireTwoFactorForStaff', value)}
            help={help('require_two_factor_for_staff_help')}
          />
          <CheckboxField
            label={label('tenant_setting', 'use_gravatar')}
            checked={draft.useGravatar}
            onChange={(value) => set('useGravatar', value)}
            help={help('use_gravatar_help')}
          />
        </>
      )}
    </GeneralSettingsForm>
  )
}
