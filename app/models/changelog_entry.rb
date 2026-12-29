# Release note of the changelog (/changelog). Links the posts it delivers; publishing it tells
# their followers (SaveChangelogEntryWorkflow). Drafts (published_at nil) are for moderators.
# external_id: id of the source in a release pipeline or MCP client (e.g. the tag "v2.1.0"),
# see ImportChangelogEntryWorkflow.
class ChangelogEntry < ApplicationRecord
  include TenantOwnable

  belongs_to :user, optional: true
  has_many :changelog_entry_posts, dependent: :delete_all
  has_many :posts, through: :changelog_entry_posts

  validates :title, presence: true, length: { maximum: 200 }
  validates :body, length: { maximum: 20_000 }
  validates :external_id, length: { maximum: 200 }, uniqueness: { scope: :tenant_id, allow_nil: true }

  normalizes :external_id, with: ->(value) { value.to_s.strip.presence }

  scope :published, -> { where.not(published_at: nil).where(published_at: ..Time.current) }
  scope :newest_first, -> { order(Arel.sql('published_at DESC NULLS FIRST'), id: :desc) }

  def published?
    published_at.present? && published_at <= Time.current
  end
end
