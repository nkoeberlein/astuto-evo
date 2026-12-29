import { useI18n } from '@/lib/i18n'
import { CheckboxField, SelectField, TextField } from '../fields'
import { GeneralSettingsForm } from './SettingsForm'

const APPROVAL_POLICIES = [
  'anonymous_require_approval',
  'never_require_approval',
  'always_require_approval',
  'new_users_require_approval',
] as const

// Site settings › Moderation: anonymous feedback and which posts wait for approval
export function ModerationPage() {
  const { t } = useI18n()
  return (
    <GeneralSettingsForm title={t('site_settings.menu.moderation')}>
      {({ draft, set, label, help }) => (
        <>
          <CheckboxField
            label={label('tenant_setting', 'allow_anonymous_feedback')}
            checked={draft.allowAnonymousFeedback}
            onChange={(value) => set('allowAnonymousFeedback', value)}
            help={help('allow_anonymous_feedback_help')}
          />
          <SelectField
            label={label('tenant_setting', 'feedback_approval_policy')}
            value={draft.feedbackApprovalPolicy}
            onChange={(value) => set('feedbackApprovalPolicy', value)}
            options={APPROVAL_POLICIES.map((policy) => ({
              value: policy,
              label: help(`feedback_approval_policy_${policy}`),
            }))}
            help={help('feedback_approval_policy_help')}
          />
          {draft.feedbackApprovalPolicy === 'new_users_require_approval' && (
            <TextField
              label={label('tenant_setting', 'trusted_after_posts')}
              type="number"
              value={String(draft.trustedAfterPosts)}
              onChange={(value) => set('trustedAfterPosts', Number(value))}
              help={help('trusted_after_posts_help')}
            />
          )}
        </>
      )}
    </GeneralSettingsForm>
  )
}
