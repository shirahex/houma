require "rails_helper"

RSpec.describe "My account" do
  it "returns the signed-in user without the password digest" do
    user = create_user(display_name: "Amine")
    sign_in_as(user)

    get "/api/v1/me"

    expect(response).to have_http_status(:ok)
    expect(json).to eq("id" => user.id.to_s, "email" => "amine@example.com", "display_name" => "Amine")
  end

  it "answers 401 to a visitor" do
    get "/api/v1/me"

    expect(response).to have_http_status(:unauthorized)
    expect(json.dig("error", "code")).to eq("sign_in_required")
  end

  it "answers 401 when the account no longer exists" do
    user = create_user
    sign_in_as(user)
    user.destroy

    get "/api/v1/me"

    expect(response).to have_http_status(:unauthorized)
  end

  it "answers 503 when MongoDB is down" do
    sign_in_as(create_user)
    allow(User).to receive(:where).and_raise(Mongo::Error::NoServerAvailable.allocate)

    get "/api/v1/me"

    expect(response).to have_http_status(:service_unavailable)
    expect(json.dig("error", "code")).to eq("service_unavailable")
  end

  describe "PATCH /api/v1/me" do
    let(:user) { create_user(display_name: "Amine") }

    def change(attributes)
      patch "/api/v1/me", params: attributes, as: :json
    end

    it "changes the display name, and nothing else" do
      sign_in_as(user)

      change(display_name: "  Amine B. ", email: "other@example.com", password_digest: "chosen")

      expect(response).to have_http_status(:ok)
      expect(json).to eq("id" => user.id.to_s, "email" => "amine@example.com", "display_name" => "Amine B.")
      expect(user.reload.authenticate(ApiHelpers::PASSWORD)).to be_truthy
    end

    it "removes the display name when it is empty" do
      sign_in_as(user)

      change(display_name: "")

      expect(json["display_name"]).to be_nil
    end

    it "refuses a name that is too long" do
      sign_in_as(user)

      change(display_name: "a" * 41)

      expect(response).to have_http_status(:unprocessable_content)
      expect(field_codes("display_name")).to eq([ "too_long" ])
    end

    it "needs an account" do
      change(display_name: "Amine")

      expect(response).to have_http_status(:unauthorized)
    end
  end

  describe "PATCH /api/v1/me/password" do
    let(:user) { create_user }

    def change(current_password:, password:)
      patch "/api/v1/me/password", params: { current_password:, password: }, as: :json
    end

    it "changes the password when the current one is right" do
      sign_in_as(user)

      change(current_password: ApiHelpers::PASSWORD, password: "another long password")

      expect(response).to have_http_status(:no_content)
      expect(user.reload.authenticate("another long password")).to be_truthy
    end

    it "keeps the password when the current one is wrong" do
      sign_in_as(user)

      change(current_password: "wrong", password: "another long password")

      expect(response).to have_http_status(:unprocessable_content)
      expect(field_codes("current_password")).to eq([ "wrong" ])
      expect(user.reload.authenticate(ApiHelpers::PASSWORD)).to be_truthy
    end

    it "refuses an empty or a short password" do
      sign_in_as(user)

      { "" => "blank", "short" => "too_short" }.each do |password, code|
        change(current_password: ApiHelpers::PASSWORD, password:)
        expect(response).to have_http_status(:unprocessable_content)
        expect(field_codes("password")).to eq([ code ])
      end
      expect(user.reload.authenticate(ApiHelpers::PASSWORD)).to be_truthy
    end

    it "needs an account" do
      change(current_password: ApiHelpers::PASSWORD, password: "another long password")

      expect(response).to have_http_status(:unauthorized)
    end
  end

  describe "a demo account, whose password is public" do
    let(:locked) { true }
    let(:demo_user) { create_user(email: "amine@houma.example", display_name: "Amine") }

    around do |example|
      Rails.configuration.x.lock_demo_accounts = locked
      example.run
    ensure
      Rails.configuration.x.lock_demo_accounts = false
    end

    def change_name
      patch "/api/v1/me", params: { display_name: "Somebody else" }, as: :json
    end

    def change_password
      patch "/api/v1/me/password",
            params: { current_password: ApiHelpers::PASSWORD, password: "another long password" }, as: :json
    end

    it "keeps its name online" do
      sign_in_as(demo_user)

      change_name

      expect(response).to have_http_status(:forbidden)
      expect(json.dig("error", "code")).to eq("demo_account")
      expect(demo_user.reload.display_name).to eq("Amine")
    end

    it "keeps its password online" do
      sign_in_as(demo_user)

      change_password

      expect(response).to have_http_status(:forbidden)
      expect(json.dig("error", "code")).to eq("demo_account")
      expect(demo_user.reload.authenticate(ApiHelpers::PASSWORD)).to be_truthy
    end

    it "does not lock the other accounts" do
      sign_in_as(create_user)

      change_name
      expect(response).to have_http_status(:ok)

      change_password
      expect(response).to have_http_status(:no_content)
    end

    context "when the app runs on a laptop" do
      let(:locked) { false }

      it "can change" do
        sign_in_as(demo_user)

        change_name
        expect(response).to have_http_status(:ok)

        change_password
        expect(response).to have_http_status(:no_content)
      end
    end
  end
end
