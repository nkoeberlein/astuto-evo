import { useSuspenseQuery } from '@tanstack/react-query'
import { boardsQuery } from '@/api/queries'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { useI18n } from '@/lib/i18n'
import { CheckboxField, SelectField, TextField } from '../fields'
import { GeneralSettingsForm } from './SettingsForm'

// Site settings › Header and navigation: start page, logo link, roadmap and header links
export function HeaderPage() {
  const { t } = useI18n()
  const { data: boards } = useSuspenseQuery(boardsQuery)
  return (
    <GeneralSettingsForm title={t('site_settings.menu.header')}>
      {({ draft, set, label, help, linksText, setLinksText }) => (
        <>
          <SelectField
            label={label('tenant_setting', 'root_board_id')}
            value={String(draft.rootBoardId)}
            onChange={(value) => set('rootBoardId', Number(value))}
            options={[
              { value: '0', label: t('roadmap.title') },
              ...boards.map((board) => ({ value: String(board.id), label: board.name })),
            ]}
          />
          <SelectField
            label={label('tenant_setting', 'logo_links_to')}
            value={draft.logoLinksTo}
            onChange={(value) => set('logoLinksTo', value)}
            options={[
              { value: 'root_page', label: help('logo_links_to_root_page') },
              { value: 'custom_url', label: help('logo_links_to_custom_url') },
              { value: 'nothing', label: help('logo_links_to_nothing') },
            ]}
          />
          {draft.logoLinksTo === 'custom_url' && (
            <TextField
              label={label('tenant_setting', 'logo_custom_url')}
              type="url"
              value={draft.logoCustomUrl ?? ''}
              onChange={(value) => set('logoCustomUrl', value || null)}
              placeholder="https://"
            />
          )}
          <CheckboxField
            label={label('tenant_setting', 'roadmap_enabled')}
            checked={draft.roadmapEnabled}
            onChange={(value) => set('roadmapEnabled', value)}
            help={help('roadmap_enabled_help')}
          />
          {draft.roadmapEnabled && (
            <CheckboxField
              label={label('tenant_setting', 'show_roadmap_in_header')}
              checked={draft.showRoadmapInHeader}
              onChange={(value) => set('showRoadmapInHeader', value)}
            />
          )}
          <SelectField
            label={label('tenant_setting', 'collapse_boards_in_header')}
            value={draft.collapseBoardsInHeader}
            onChange={(value) => set('collapseBoardsInHeader', value)}
            options={[
              { value: 'no_collapse', label: help('collapse_boards_in_header_no_collapse') },
              {
                value: 'always_collapse',
                label: help('collapse_boards_in_header_always_collapse'),
              },
            ]}
          />
          <div className="space-y-1.5">
            <Label htmlFor="custom-links">{label('tenant_setting', 'custom_links')}</Label>
            <Textarea
              id="custom-links"
              rows={3}
              value={linksText}
              onChange={(event) => setLinksText(event.target.value)}
              placeholder="Docs|https://example.com/docs"
              aria-describedby="custom-links-help"
              className="font-mono text-sm"
            />
            <p id="custom-links-help" className="text-sm text-muted-foreground">
              {help('custom_links_help')}
            </p>
          </div>
        </>
      )}
    </GeneralSettingsForm>
  )
}
