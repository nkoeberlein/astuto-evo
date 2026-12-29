# frozen_string_literal: true

module Mcp
  module Tools
    # Writes a changelog entry, e.g. release notes an assistant drafted from commits or merged
    # pull requests. Drafts by default: a moderator reads them on /changelog before publishing.
    class SaveChangelogEntry < Base
      tool_name 'save_changelog_entry'
      description 'Create a changelog entry (release notes for the users of this feedback space), or update one. ' \
                  'New entries are drafts unless published is true; moderators review drafts on the changelog page. ' \
                  'Write for users, not developers: what changed for them, in Markdown, without commit hashes. ' \
                  'Pass external_id (e.g. the release tag "v2.1.0") to update the entry of that release instead of ' \
                  'adding a second one, or changelog_entry_id to update a known entry. post_ids links the delivered ' \
                  'feedback posts (find them with search_posts); their followers get an email when the entry is published.'
      input_schema(
        properties: {
          title: { type: 'string', description: 'Title of the entry (max. 200 characters), e.g. "Version 2.1: dark mode".' },
          body: { type: 'string', description: 'Text in Markdown (max. 20,000 characters).' },
          external_id: { type: 'string', description: 'Optional id of the source, e.g. the release tag; an entry with the same id is updated.' },
          changelog_entry_id: { type: 'integer', description: 'Optional ID of an existing entry to update.' },
          post_ids: { type: 'array', items: { type: 'integer' }, description: 'Optional IDs of the approved posts this entry delivers (replaces the linked posts).' },
          published: { type: 'boolean', description: 'true publishes the entry, false makes it a draft again; leave out to keep the state (new entries: draft).' }
        },
        required: %w[title],
        additionalProperties: false
      )
      annotations(read_only_hint: false, destructive_hint: false, idempotent_hint: true, open_world_hint: false)

      def self.run(user:, title:, body: nil, external_id: nil, changelog_entry_id: nil, post_ids: nil, published: nil)
        attributes = { title: title, body: body, external_id: external_id }.compact
        workflow = ImportChangelogEntryWorkflow.new(
          entry: changelog_entry_id ? ChangelogEntry.find(changelog_entry_id) : nil,
          actor: user,
          source: 'mcp',
          attributes: attributes,
          post_ids: post_ids,
          published: published
        )
        raise ArgumentError, workflow.entry.errors.full_messages.join(', ') unless workflow.run

        { created: workflow.created?, changelog_entry: Api::V1::ChangelogEntrySerializer.call(workflow.entry) }
      end
    end
  end
end
