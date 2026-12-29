module Authentication
  extend ActiveSupport::Concern

  private

  def sign_in(user)
    # A new session at each sign-in, so a session id known before it becomes useless.
    reset_session
    session[:user_id] = user.id.to_s
    @current_user = user
  end

  def sign_out
    reset_session
    @current_user = nil
  end

  def current_user
    @current_user ||= User.where(id: session[:user_id]).first if session[:user_id]
  end

  def require_sign_in
    render_error(:sign_in_required, "Sign in to continue.", status: :unauthorized) unless current_user
  end

  def refuse_locked_account
    return if AccountPolicy.new(current_user).change_allowed?

    render_error(:demo_account, "The name and the password of a demo account cannot be changed online.",
                 status: :forbidden)
  end
end
