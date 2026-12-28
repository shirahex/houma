module Api
  module V1
    class CurrentUserController < ApplicationController
      before_action :require_sign_in

      def show
        render json: CurrentUserSerializer.new(current_user)
      end

      def update
        current_user.update!(params.permit(:display_name))
        render json: CurrentUserSerializer.new(current_user)
      end
    end
  end
end
