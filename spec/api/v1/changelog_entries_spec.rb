require 'swagger_helper'

RSpec.describe 'api/v1/changelog_entries', type: :request do
  include_context 'API Authentication'

  before(:each) do
    @post = FactoryBot.create(:post, title: 'Dark mode')
    @follower = FactoryBot.create(:user, email: 'follower@example.com')
    Follow.create!(user: @follower, post: @post)
    @entry = ChangelogEntry.create!(title: 'Version 2.0', body: 'First release', external_id: 'v2.0.0', published_at: 1.day.ago)
  end

  path '/api/v1/changelog_entries' do
    get('List changelog entries') do
      tags 'Changelog'
      description 'List changelog entries, newest first; drafts come first.'
      security [{ api_key: [] }]
      produces 'application/json'

      parameter name: :external_id, in: :query, type: :string, required: false, description: 'Only the entry with this external ID (e.g. a release tag)'
      parameter name: :limit, in: :query, type: :integer, required: false, description: 'Number of entries (1 to 100, default 20)'
      parameter name: :offset, in: :query, type: :integer, required: false, description: 'Number of entries to skip'

      response(200, 'successful') do
        let(:Authorization) { "Bearer #{@moderator_api_token}" }
        let(:external_id) { 'v2.0.0' }

        schema type: :array, items: { '$ref' => '#/components/schemas/ChangelogEntry' }

        run_test! do |response|
          data = JSON.parse(response.body)
          expect(data.map { |entry| entry['id'] }).to eq([@entry.id])
          expect(data.first).to include('published' => true, 'external_id' => 'v2.0.0')
        end
      end

      response(401, 'unauthorized') do
        let(:Authorization) { nil }

        schema '$ref' => '#/components/schemas/Error'

        run_test!
      end
    end

    post('Create or update changelog entry') do
      tags 'Changelog'
      description 'Create a changelog entry. It is a draft unless `published` is true. ' \
                  'If an entry with the same `external_id` exists, it is updated instead (response 200), ' \
                  'so a release pipeline can run twice for the same tag. Publishing emails the followers of the linked posts once.'
      security [{ api_key: [] }]
      consumes 'application/json'
      produces 'application/json'

      parameter name: :changelog_entry, in: :body, schema: {
        type: :object,
        properties: {
          title: { type: :string, description: 'Title of the entry (max. 200 characters)' },
          body: { type: :string, description: 'Text in Markdown (max. 20,000 characters)' },
          external_id: { type: :string, nullable: true, description: 'ID of the source, e.g. the release tag (optional)' },
          post_ids: { type: :array, items: { type: :integer }, description: 'IDs of approved Posts the entry delivers (optional; replaces the linked posts)' },
          published: { type: :boolean, description: 'true publishes, false makes a draft; leave out to keep the state (new entries: draft)' }
        },
        required: ['title']
      }

      response(201, 'created') do
        let(:Authorization) { "Bearer #{@moderator_api_token}" }
        let(:changelog_entry) { { title: 'Version 2.1', body: '- Dark mode', external_id: 'v2.1.0', post_ids: [@post.id] } }

        schema '$ref' => '#/components/schemas/ChangelogEntry'

        run_test! do |response|
          data = JSON.parse(response.body)
          expect(data).to include('title' => 'Version 2.1', 'published' => false, 'post_ids' => [@post.id])
          expect(AuditEvent.last).to have_attributes(action: 'changelog.create', source: 'api')
        end
      end

      response(200, 'updated the entry with the same external_id') do
        let(:Authorization) { "Bearer #{@moderator_api_token}" }
        let(:changelog_entry) { { title: 'Version 2.0.0', body: 'Fixed notes', external_id: 'v2.0.0' } }

        schema '$ref' => '#/components/schemas/ChangelogEntry'

        run_test! do |response|
          data = JSON.parse(response.body)
          expect(data['id']).to eq(@entry.id)
          expect(@entry.reload).to have_attributes(title: 'Version 2.0.0', body: 'Fixed notes')
          expect(ChangelogEntry.count).to eq(1)
          # A published entry stays published when published is left out
          expect(data['published']).to be(true)
        end
      end

      response(400, 'bad request') do
        let(:Authorization) { "Bearer #{@moderator_api_token}" }
        let(:changelog_entry) { { body: 'No title' } }

        schema '$ref' => '#/components/schemas/Error'

        run_test!
      end

      response(422, 'invalid') do
        let(:Authorization) { "Bearer #{@moderator_api_token}" }
        let(:changelog_entry) { { title: 'x' * 201 } }

        schema '$ref' => '#/components/schemas/Error'

        run_test!
      end
    end
  end

  path '/api/v1/changelog_entries/{id}' do
    parameter name: :id, in: :path, type: :integer, required: true, description: 'ID of the changelog entry'

    get('Get changelog entry') do
      tags 'Changelog'
      security [{ api_key: [] }]
      produces 'application/json'

      response(200, 'successful') do
        let(:Authorization) { "Bearer #{@moderator_api_token}" }
        let(:id) { @entry.id }

        schema '$ref' => '#/components/schemas/ChangelogEntry'

        run_test!
      end

      response(404, 'not found') do
        let(:Authorization) { "Bearer #{@moderator_api_token}" }
        let(:id) { 0 }

        schema '$ref' => '#/components/schemas/Error'

        run_test!
      end
    end

    put('Update changelog entry') do
      tags 'Changelog'
      description 'Change title, text, linked posts or the publication. Publishing emails the followers of the linked posts once.'
      security [{ api_key: [] }]
      consumes 'application/json'
      produces 'application/json'

      parameter name: :changelog_entry, in: :body, schema: {
        type: :object,
        properties: {
          title: { type: :string },
          body: { type: :string },
          external_id: { type: :string, nullable: true },
          post_ids: { type: :array, items: { type: :integer } },
          published: { type: :boolean }
        }
      }

      response(200, 'successful') do
        let(:Authorization) { "Bearer #{@moderator_api_token}" }
        let(:draft) { ChangelogEntry.create!(title: 'Version 2.2') }
        let(:id) { draft.id }
        let(:changelog_entry) { { post_ids: [@post.id], published: true } }

        schema '$ref' => '#/components/schemas/ChangelogEntry'

        it 'publishes the draft and emails the followers' do |example|
          expect { submit_request(example.metadata) }
            .to have_enqueued_mail(UserMailer, :notify_follower_of_changelog_entry).once
          assert_response_matches_metadata(example.metadata)
          expect(draft.reload).to be_published
          expect(AuditEvent.pluck(:action)).to include('changelog.update', 'changelog.publish')
        end
      end
    end

    delete('Delete changelog entry') do
      tags 'Changelog'
      security [{ api_key: [] }]
      produces 'application/json'

      response(200, 'successful') do
        let(:Authorization) { "Bearer #{@moderator_api_token}" }
        let(:id) { @entry.id }

        schema '$ref' => '#/components/schemas/Id'

        run_test! do
          expect(ChangelogEntry.exists?(@entry.id)).to be(false)
        end
      end
    end
  end
end
