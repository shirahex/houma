# A user as the others see them. Never add the email here.
class AuthorSerializer
  def initialize(user)
    @user = user
  end

  def as_json(*)
    { id: @user.id.to_s, display_name: @user.display_name }
  end
end
