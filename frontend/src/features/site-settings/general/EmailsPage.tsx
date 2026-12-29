import { useSuspenseQuery } from '@tanstack/react-query'
import { Mail } from 'lucide-react'
import { useSendTestEmail } from '@/api/mutations'
import { sessionQuery } from '@/api/queries'
import { FormError } from '@/components/FormError'
import { Button } from '@/components/ui/button'
import { useI18n } from '@/lib/i18n'
import { TextField } from '../fields'
import { GeneralSettingsForm } from './SettingsForm'

// Site settings › Emails: logo size and a test email
export function EmailsPage() {
  const { t } = useI18n()
  return (
    <GeneralSettingsForm title={t('site_settings.menu.emails')}>
      {({ draft, set, label, help }) => (
        <>
          <TextField
            label={label('tenant_setting', 'mail_logo_size')}
            type="number"
            value={String(draft.mailLogoSize)}
            onChange={(value) => set('mailLogoSize', Number(value))}
            help={help('mail_logo_size_help')}
          />
          <TestEmailButton />
        </>
      )}
    </GeneralSettingsForm>
  )
}

// Checks the email configuration without saving anything (type="button": never submits the form)
function TestEmailButton() {
  const { t } = useI18n()
  const { data: session } = useSuspenseQuery(sessionQuery)
  const send = useSendTestEmail()
  const email = session.user?.email ?? ''

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="outline"
          disabled={send.isPending}
          onClick={() => send.mutate()}
        >
          <Mail className="size-4" aria-hidden />
          {t('site_settings.general.test_email')}
        </Button>
        <p className="text-sm text-muted-foreground">
          {t('site_settings.general.test_email_help', { email })}
        </p>
      </div>
      <p className="text-sm" aria-live="polite">
        {send.data &&
          t('site_settings.general.test_email_sent', {
            email: send.data.sentTo,
            method: send.data.deliveryMethod,
            from: send.data.from,
          })}
      </p>
      <FormError error={send.error} />
    </div>
  )
}
