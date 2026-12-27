module Api
  module V1
    class SessionsController < ApplicationController
      rate_limit to: 10, within: 3.minutes, only: :create,
                 by: -> { [ request.remote_ip, User.normalize_email(params[:email]) ].join(":") }

      def create
        credentials = params.permit(:email, :password)
        user = User.find_by_email(credentials[:email])

        if user&.authenticate(credentials[:password].to_s)
          sign_in(user)
          render json: CurrentUserSerializer.new(user), status: :created
        else
          # The same answer in both cases, so it does not tell which emails have an account.
          render_error(:invalid_credentials, "The email or the password is wrong.", status: :unauthorized)
        end
      end

      def destroy
        sign_out
        head :no_content
      end
    end
  end
end
