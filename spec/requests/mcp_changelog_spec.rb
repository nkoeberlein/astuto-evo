# frozen_string_literal: true

require 'rails_helper'

RSpec.describe 'MCP tool save_changelog_entry', type: :request do
  let(:tenant) { Tenant.first || FactoryBot.create(:tenant) }
  let(:moderator) { FactoryBot.create(:moderator, tenant: tenant) }
  let(:api_key) { ApiKey.create!(user: moderator, tenant: tenant) }
  let(:shipped) { FactoryBot.create(:post, tenant: tenant, title: 'Dark mode', approval_status: 'approved') }

  before { Current.tenant = tenant }

  def call_tool(arguments)
    post '/mcp',
         params: { jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'save_changelog_entry', arguments: arguments } }.to_json,
         headers: { 'Authorization' => "Bearer #{api_key.token}", 'Content-Type' => 'application/json' }
    expect(response).to have_http_status(:ok)
    JSON.parse(response.body)['result']
  end

  it 'creates a draft and links the posts' do
    result = call_tool(title: 'Version 2.1', body: '- Dark mode', external_id: 'v2.1.0', post_ids: [shipped.id])

    expect(result['isError']).to be(false)
    data = result['structuredContent']
    expect(data['created']).to be(true)
    expect(data['changelog_entry']).to include('title' => 'Version 2.1', 'published' => false, 'post_ids' => [shipped.id])
    expect(AuditEvent.last).to have_attributes(action: 'changelog.create', source: 'mcp')
  end

  it 'updates the entry with the same external_id instead of adding one' do
    call_tool(title: 'Version 2.1', external_id: 'v2.1.0')
    result = call_tool(title: 'Version 2.1: dark mode', external_id: 'v2.1.0', published: true)

    expect(result['structuredContent']).to include('created' => false)
    expect(ChangelogEntry.count).to eq(1)
    expect(ChangelogEntry.first).to have_attributes(title: 'Version 2.1: dark mode')
    expect(ChangelogEntry.first).to be_published
  end

  it 'reports invalid input as a tool error' do
    result = call_tool(title: '')

    expect(result['isError']).to be(true)
    expect(ChangelogEntry.count).to eq(0)
  end
end
