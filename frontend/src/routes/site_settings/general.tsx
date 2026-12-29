import { createFileRoute } from '@tanstack/react-router'
import { generalSettingsQuery } from '@/api/queries'
import { ErrorView } from '@/features/layout/ErrorView'
import { GeneralPage } from '@/features/site-settings/general/GeneralPage'
import { requireAdmin } from '@/features/site-settings/route'
import { SiteSettingsLayout } from '@/features/site-settings/SiteSettingsLayout'

export const Route = createFileRoute('/site_settings/general')({
  loader: async ({ context: { queryClient }, location }) => {
    await requireAdmin(queryClient, location)
    await queryClient.ensureQueryData(generalSettingsQuery)
  },
  component: () => (
    <SiteSettingsLayout>
      <GeneralPage />
    </SiteSettingsLayout>
  ),
  errorComponent: ({ error }) => <ErrorView error={error} />,
})
