Rails.application.configure do
  config.enable_reloading = true
  config.eager_load = false
  config.consider_all_requests_local = true
  config.cache_store = :memory_store
  config.active_support.deprecation = :log
  config.action_controller.raise_on_missing_callback_actions = true

  # Docker shows the logs of a container only when they are written to the standard output.
  config.logger = ActiveSupport::TaggedLogging.logger($stdout)
end
