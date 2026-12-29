require 'rails_helper'

# Every enabled language has every key of English in our own translation files
# (config/locales/**/*.yml, merged per language, as I18n does) and keeps every placeholder:
# a missing %{name} or %link% shows up as a raw or empty value in pages and emails.
# Extra keys in other languages (older Rails overrides, unused keys) are harmless.
RSpec.describe 'translation files' do
  plural_keys = %w[zero one two few many other]

  flatten = lambda do |hash, prefix = nil|
    hash.each_with_object({}) do |(key, value), out|
      path = [prefix, key].compact.join('.')
      if value.is_a?(Hash) && !(value.keys.map(&:to_s) - plural_keys).empty?
        out.merge!(flatten.call(value, path))
      else
        out[path] = value
      end
    end
  end

  placeholders = ->(text) { text.to_s.scan(/%\{\w+\}|%link%/).uniq.sort }

  # Deep-merged before flattening: a plural can be split over two files (one here, other there)
  trees = Hash.new { |hash, locale| hash[locale] = {} }
  Rails.root.glob('config/locales/**/*.yml').each do |file|
    YAML.safe_load_file(file).each { |locale, tree| trees[locale] = trees[locale].deep_merge(tree) }
  end
  translations = trees.transform_values { |tree| flatten.call(tree) }
  english = translations.fetch('en')

  (I18n.available_locales.map(&:to_s) - ['en']).each do |locale|
    it "#{locale} has every key of English with the same placeholders" do
      own = translations.fetch(locale)
      expect(english.keys - own.keys).to eq([])

      mismatches = english.filter_map do |key, value|
        theirs = own[key]
        if value.is_a?(Hash)
          next "#{key} is not pluralized" unless theirs.is_a?(Hash)

          expected = placeholders.call(value['other'])
          next "#{key}.other has #{placeholders.call(theirs['other'])}, English #{expected}" if placeholders.call(theirs['other']) != expected

          unknown = placeholders.call(theirs['one']) - expected
          "#{key}.one has unknown #{unknown}" if unknown.any?
        elsif placeholders.call(value) != placeholders.call(theirs)
          "#{key} has #{placeholders.call(theirs)}, English #{placeholders.call(value)}"
        end
      end
      expect(mismatches).to eq([])
    end
  end
end
