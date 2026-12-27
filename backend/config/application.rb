require_relative "boot"

# Only the parts of Rails this API uses. Mongoid replaces Active Record.
require "rails"
require "active_model/railtie"
require "action_controller/railtie"

Bundler.require(*Rails.groups)

module Houma
  class Application < Rails::Application
    config.load_defaults 8.1
    config.api_only = true
  end
end
