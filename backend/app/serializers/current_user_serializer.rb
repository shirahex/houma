# The account as its owner sees it. This is the only serializer that contains an email.
class CurrentUserSerializer
  def initialize(user)
    @user = user
  end

  def as_json(*)
    {
      id: @user.id.to_s,
      email: @user.email,
      display_name: @user.display_name
    }
  end
end
