import { SORT_OPTIONS } from '@/api/queries'
import { useI18n } from '@/lib/i18n'
import { CheckboxField, SelectField } from '../fields'
import { GeneralSettingsForm } from './SettingsForm'

// Site settings › Board display: sorting, votes and the status filter of the board pages
export function BoardDisplayPage() {
  const { t } = useI18n()
  return (
    <GeneralSettingsForm title={t('site_settings.menu.board_display')}>
      {({ draft, set, label, help }) => (
        <>
          <SelectField
            label={label('tenant_setting', 'default_post_sorting')}
            value={draft.defaultPostSorting}
            onChange={(value) => set('defaultPostSorting', value)}
            options={SORT_OPTIONS.map((option) => ({
              value: option,
              label: t(`board.sort_by_box.${option}`),
            }))}
            help={help('default_post_sorting_help')}
          />
          <CheckboxField
            label={label('tenant_setting', 'show_vote_count')}
            checked={draft.showVoteCount}
            onChange={(value) => set('showVoteCount', value)}
            help={help('show_vote_count_help')}
          />
          <CheckboxField
            label={label('tenant_setting', 'show_vote_button_in_board')}
            checked={draft.showVoteButtonInBoard}
            onChange={(value) => set('showVoteButtonInBoard', value)}
            help={help('show_vote_button_in_board_help')}
          />
          <CheckboxField
            label={label('tenant_setting', 'hide_unused_statuses_in_filter_by_status')}
            checked={draft.hideUnusedStatusesInFilterByStatus}
            onChange={(value) => set('hideUnusedStatusesInFilterByStatus', value)}
            help={help('hide_unused_statuses_in_filter_by_status_help')}
          />
        </>
      )}
    </GeneralSettingsForm>
  )
}
