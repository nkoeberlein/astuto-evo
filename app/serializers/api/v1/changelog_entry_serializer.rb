module Api::V1
  # Changelog entry for the REST API and the MCP tools (snake_case, drafts included: only
  # moderators and admins hold API keys)
  module ChangelogEntrySerializer
    def self.call(entry)
      {
        id: entry.id,
        title: entry.title,
        body: entry.body,
        external_id: entry.external_id,
        published: entry.published?,
        published_at: entry.published_at&.iso8601,
        post_ids: entry.posts.map(&:id).sort,
        created_at: entry.created_at.iso8601,
        updated_at: entry.updated_at.iso8601
      }
    end
  end
end
