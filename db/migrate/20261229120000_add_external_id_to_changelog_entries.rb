# Changelog entries created by release pipelines or MCP clients carry an id of their source
# (e.g. the release tag v2.1.0), so running the same release again updates the entry
class AddExternalIdToChangelogEntries < ActiveRecord::Migration[8.1]
  def change
    add_column :changelog_entries, :external_id, :string, limit: 200
    add_index :changelog_entries, [:tenant_id, :external_id], unique: true, where: 'external_id IS NOT NULL'
  end
end
