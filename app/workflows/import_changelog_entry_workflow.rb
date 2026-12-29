# Saves a changelog entry for an integration (REST API, MCP) and writes the audit log.
# Without an entry it looks one up by external_id: a release pipeline that runs twice for the
# same tag updates its entry instead of adding a second one. New entries are drafts unless
# published is true; nil keeps the publication state of an existing entry.
class ImportChangelogEntryWorkflow
  attr_reader :entry

  def initialize(actor:, source:, attributes:, entry: nil, post_ids: nil, published: nil, ip: nil)
    @actor = actor
    @source = source
    @ip = ip
    @attributes = attributes.to_h.symbolize_keys.slice(:title, :body, :external_id)
    @entry = entry || find_or_build(@attributes[:external_id])
    @post_ids = post_ids
    @published = published
  end

  def created?
    @created
  end

  # Returns false with entry.errors on invalid input
  def run
    @created = entry.new_record?
    was_published = entry.published?
    saved = SaveChangelogEntryWorkflow.new(
      entry: entry, actor: @actor, attributes: @attributes, post_ids: @post_ids, published: @published
    ).run
    return false unless saved

    audit(created? ? 'changelog.create' : 'changelog.update', entry.saved_changes.except('followers_notified_at'))
    audit('changelog.publish', {}) if entry.published? && !was_published
    entry.reload
    true
  rescue ActiveRecord::RecordNotUnique
    # The same external_id arrived twice at the same moment
    entry.errors.add(:external_id, :taken)
    false
  end

  private

    def find_or_build(external_id)
      key = external_id.to_s.strip.presence
      (key && ChangelogEntry.find_by(external_id: key)) || ChangelogEntry.new
    end

    def audit(action, changes)
      AuditEvent.record!(action: action, actor: @actor, subject: entry, changes: changes, source: @source, ip: @ip, subject_label: entry.title)
    rescue StandardError => e
      Rails.logger.error { "[audit] #{action} not recorded: #{e.class}: #{e.message}" }
    end
end
