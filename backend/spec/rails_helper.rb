require "spec_helper"

ENV["RAILS_ENV"] = "test"
require_relative "../config/environment"
require "rspec/rails"

Dir[File.join(__dir__, "support/*.rb")].each { |file| require file }

RSpec.configure do |config|
  config.infer_spec_type_from_file_location!
  config.filter_rails_from_backtrace!
  config.include ApiHelpers, type: :request

  config.before(:suite) do
    Rails.application.eager_load!
    Mongoid::Tasks::Database.create_indexes
  end

  config.before do
    Mongoid.truncate!
    Rails.cache.clear
  end
end
