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

    # API mode removes cookies. The session needs them: it lives in one encrypted cookie
    # that JavaScript cannot read.
    config.session_store :cookie_store, key: "_houma_session", httponly: true, same_site: :lax,
                                        secure: Rails.env.production?
    config.middleware.use ActionDispatch::Cookies
    config.middleware.use config.session_store, config.session_options

    # Read by AccountPolicy. Production turns it on.
    config.x.lock_demo_accounts = false
  end
end
