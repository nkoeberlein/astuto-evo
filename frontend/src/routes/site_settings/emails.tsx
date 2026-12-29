import { createFileRoute } from '@tanstack/react-router'
import { generalSettingsQuery } from '@/api/queries'
import { ErrorView } from '@/features/layout/ErrorView'
import { EmailsPage } from '@/features/site-settings/general/EmailsPage'
import { requireAdmin } from '@/features/site-settings/route'
import { SiteSettingsLayout } from '@/features/site-settings/SiteSettingsLayout'

export const Route = createFileRoute('/site_settings/emails')({
  loader: async ({ context: { queryClient }, location }) => {
    await requireAdmin(queryClient, location)
    await queryClient.ensureQueryData(generalSettingsQuery)
  },
  component: () => (
    <SiteSettingsLayout>
      <EmailsPage />
    </SiteSettingsLayout>
  ),
  errorComponent: ({ error }) => <ErrorView error={error} />,
})
