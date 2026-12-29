import { createFileRoute } from '@tanstack/react-router'
import { generalSettingsQuery } from '@/api/queries'
import { ErrorView } from '@/features/layout/ErrorView'
import { ModerationPage } from '@/features/site-settings/general/ModerationPage'
import { requireAdmin } from '@/features/site-settings/route'
import { SiteSettingsLayout } from '@/features/site-settings/SiteSettingsLayout'

export const Route = createFileRoute('/site_settings/moderation')({
  loader: async ({ context: { queryClient }, location }) => {
    await requireAdmin(queryClient, location)
    await queryClient.ensureQueryData(generalSettingsQuery)
  },
  component: () => (
    <SiteSettingsLayout>
      <ModerationPage />
    </SiteSettingsLayout>
  ),
  errorComponent: ({ error }) => <ErrorView error={error} />,
})
