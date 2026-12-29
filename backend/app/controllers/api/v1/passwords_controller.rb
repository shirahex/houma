module Api
  module V1
    class PasswordsController < ApplicationController
      before_action :require_sign_in, :refuse_locked_account
      # Somebody who finds an open computer must not be able to guess the password.
      rate_limit to: 10, within: 3.minutes, by: -> { current_user.id.to_s }

      def update
        return render_wrong_password unless current_user.authenticate(params[:current_password].to_s)

        # nil and not "": Rails ignores an empty password, and would answer that it was changed.
        current_user.update!(password: params[:password].to_s.presence)
        head :no_content
      end

      private

      def render_wrong_password
        message = "The current password is wrong."
        render_error(:validation_failed, message, status: :unprocessable_content,
                                                  fields: { current_password: [ { code: :wrong, message: } ] })
      end
    end
  end
end
