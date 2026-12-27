module Api
  module V1
    class UsersController < ApplicationController
      DUPLICATE_KEY = 11000

      def create
        user = User.create!(params.permit(:email, :password, :display_name))
        sign_in(user)
        render json: CurrentUserSerializer.new(user), status: :created
      rescue Mongo::Error::OperationFailure => error
        raise unless error.code == DUPLICATE_KEY

        render_email_taken
      end

      private

      def render_email_taken
        message = "This email already has an account."
        render_error(:email_taken, message, status: :conflict, fields: { email: [ { code: :taken, message: } ] })
      end
    end
  end
end
