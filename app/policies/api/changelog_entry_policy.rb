module Api
  # Changelog entries through the REST API: moderators and admins (every key holder)
  class ChangelogEntryPolicy < BasePolicy
    %i[index? show? create? update? destroy?].each do |action|
      define_method(action) { api_key.user.moderator? }
    end
  end
end
