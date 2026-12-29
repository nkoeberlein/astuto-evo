require 'rails_helper'

# The site settings pages are part of the v2 frontend: every page there (one route file each)
# needs a Rails route, or a reload of the page ends in a 404
RSpec.describe 'site settings routing', :aggregate_failures, type: :routing do
  pages = Rails.root.glob('frontend/src/routes/site_settings/*.tsx').map { |file| file.basename('.tsx').to_s }

  it 'knows the pages of the frontend' do
    expect(pages).to include('general', 'access', 'moderation', 'webhooks')
  end

  it 'routes every page to the SPA' do
    pages.each do |page|
      expect(get: "/site_settings/#{page}").to route_to(controller: 'spa', action: 'show')
    end
  end
end
