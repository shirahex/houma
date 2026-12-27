module ApiHelpers
  PASSWORD = "a long password"

  def create_user(email: "amine@example.com", **attributes)
    User.create!(email:, password: PASSWORD, **attributes)
  end

  def post_json(path, body = {})
    post path, params: body, as: :json
  end

  def sign_in_as(user)
    post_json "/api/v1/session", email: user.email, password: PASSWORD
  end

  def json
    response.parsed_body
  end

  def field_codes(field)
    json.dig("error", "fields", field).pluck("code")
  end
end
