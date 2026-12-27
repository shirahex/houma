require "rails_helper"

RSpec.describe "GET /api/v1/me" do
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
end
