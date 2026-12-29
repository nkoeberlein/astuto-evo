require 'rails_helper'

# The site settings pages are part of the v2 frontend: each needs a Rails route, or reloading the
# page ends in a 404. frontend/src/features/site-settings/menu.test.ts checks that this list
# matches the pages of the frontend (the specs run without the frontend sources in CI).
RSpec.describe 'site settings routing', :aggregate_failures, type: :routing do
  Rails.application.reload_routes_unless_loaded # routes load lazily in tests
  pages = Rails.application.routes.named_routes.names.map(&:to_s).grep(/\Asite_settings_/).map { |name| name.delete_prefix('site_settings_') }

  it 'knows the pages of the frontend' do
    expect(pages).to include('general', 'access', 'moderation', 'webhooks')
  end

  it 'routes every page to the SPA' do
    pages.each do |page|
      expect(get: "/site_settings/#{page}").to route_to(controller: 'spa', action: 'show')
    end
  end
end
