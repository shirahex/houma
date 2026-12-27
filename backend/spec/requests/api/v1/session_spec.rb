require "rails_helper"

RSpec.describe "/api/v1/session" do
  let!(:user) { create_user }

  describe "POST" do
    it "signs in with the right password" do
      post_json "/api/v1/session", email: "Amine@example.com", password: ApiHelpers::PASSWORD

      expect(response).to have_http_status(:created)
      expect(json["email"]).to eq("amine@example.com")
    end

    it "sends a cookie that JavaScript cannot read and other sites cannot use" do
      sign_in_as(user)

      expect(response.headers["Set-Cookie"]).to match(/_houma_session=.*httponly/i).and match(/samesite=lax/i)
    end

    it "gives the same answer for an unknown email and a wrong password" do
      post_json "/api/v1/session", email: user.email, password: "wrong"
      wrong_password = [ response.status, response.body ]
      post_json "/api/v1/session", email: "unknown@example.com", password: "wrong"
      unknown_email = [ response.status, response.body ]

      expect(wrong_password).to eq(unknown_email)
      expect(response).to have_http_status(:unauthorized)
      expect(json.dig("error", "code")).to eq("invalid_credentials")
    end

    it "refuses a MongoDB operator in place of a value" do
      post_json "/api/v1/session", email: { "$ne" => nil }, password: ApiHelpers::PASSWORD

      expect(response).to have_http_status(:unauthorized)
    end

    it "blocks the eleventh attempt on an account, even with the right password" do
      10.times { post_json "/api/v1/session", email: user.email, password: "wrong" }
      sign_in_as(user)

      expect(response).to have_http_status(:too_many_requests)
      expect(json.dig("error", "code")).to eq("too_many_requests")
    end

    it "does not block the other accounts" do
      other = create_user(email: "salma@example.com")
      11.times { post_json "/api/v1/session", email: user.email, password: "wrong" }
      sign_in_as(other)

      expect(response).to have_http_status(:created)
    end
  end

  describe "DELETE" do
    it "signs out" do
      sign_in_as(user)
      delete "/api/v1/session"
      expect(response).to have_http_status(:no_content)

      get "/api/v1/me"
      expect(response).to have_http_status(:unauthorized)
    end

    it "changes nothing when nobody is signed in" do
      delete "/api/v1/session"

      expect(response).to have_http_status(:no_content)
    end
  end
end
