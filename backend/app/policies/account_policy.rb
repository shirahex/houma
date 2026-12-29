# The password of the demo accounts is in the README. Online, all the visitors share these accounts,
# so nobody can change their name or their password. On a laptop, nothing is shared.
class AccountPolicy
  DEMO_EMAILS = %w[amine@houma.example salma@houma.example].freeze

  def initialize(user)
    @user = user
  end

  def change_allowed?
    !(Rails.configuration.x.lock_demo_accounts && DEMO_EMAILS.include?(@user.email))
  end
end
