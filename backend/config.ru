# The server starts here.
require_relative "config/environment"

if Rails.env.production? && ENV["DEMO_DATA"].present?
  require_relative "lib/first_start"
  FirstStart.run
end

run Rails.application
Rails.application.load_server
