module Api
  module V1
    class HealthController < ApplicationController
      def show
        Mongoid.default_client.database.command(ping: 1)
        render json: { status: "ok", database: "ok" }
      rescue Mongo::Error
        render json: { status: "error", database: "unreachable" }, status: :service_unavailable
      end
    end
  end
end
