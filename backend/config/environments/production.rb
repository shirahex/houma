Rails.application.configure do
  config.enable_reloading = false
  config.eager_load = true
  config.consider_all_requests_local = false
  # The browser asks again if a file has changed, so a new version is visible at once.
  config.public_file_server.headers = { "cache-control" => "no-cache" }
  config.cache_store = :memory_store
  config.assume_ssl = true
  config.force_ssl = true
  config.log_tags = [ :request_id ]
  config.logger = ActiveSupport::TaggedLogging.logger($stdout)
  config.log_level = ENV.fetch("RAILS_LOG_LEVEL", "info")
  config.active_support.report_deprecations = false
  config.x.lock_demo_accounts = true
end
