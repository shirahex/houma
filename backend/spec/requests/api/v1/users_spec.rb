require "rails_helper"

RSpec.describe "POST /api/v1/users" do
  let(:account) { { email: "Amine@example.com", password: "a long password", display_name: "Amine" } }

  it "creates the account and signs the user in" do
    post_json "/api/v1/users", account

    expect(response).to have_http_status(:created)
    expect(json).to eq("id" => User.first.id.to_s, "email" => "amine@example.com", "display_name" => "Amine")

    get "/api/v1/me"
    expect(response).to have_http_status(:ok)
  end

  it "accepts an account without a display name" do
    post_json "/api/v1/users", account.except(:display_name)

    expect(response).to have_http_status(:created)
    expect(json["display_name"]).to be_nil
  end

  it "says which fields are wrong" do
    post_json "/api/v1/users", email: "amine", password: "short"

    expect(response).to have_http_status(:unprocessable_content)
    expect(json.dig("error", "code")).to eq("validation_failed")
    expect(field_codes("email")).to eq([ "invalid" ])
    expect(field_codes("password")).to eq([ "too_short" ])
  end

  it "gives one error per missing field" do
    post_json "/api/v1/users"

    expect(response).to have_http_status(:unprocessable_content)
    expect(field_codes("email")).to eq([ "blank" ])
    expect(field_codes("password")).to eq([ "blank" ])
  end

  it "answers 409 when the email already has an account" do
    create_user

    post_json "/api/v1/users", account

    expect(response).to have_http_status(:conflict)
    expect(field_codes("email")).to eq([ "taken" ])
    expect(User.count).to eq(1)
  end

  it "ignores fields the user must not choose" do
    post_json "/api/v1/users", account.merge(password_digest: "chosen", _id: "chosen")

    expect(response).to have_http_status(:created)
    expect(User.first.password_digest).not_to eq("chosen")
    expect(User.first.id.to_s).not_to eq("chosen")
  end

  it "refuses a body that is not JSON" do
    post "/api/v1/users", params: account

    expect(response).to have_http_status(:unsupported_media_type)
    expect(json.dig("error", "code")).to eq("json_required")
    expect(User.count).to eq(0)
  end

  it "keeps the same error shape when the JSON is broken" do
    post "/api/v1/users", params: "{ broken", headers: { "CONTENT_TYPE" => "application/json" }

    expect(response).to have_http_status(:bad_request)
    expect(json.dig("error", "code")).to eq("malformed_json")
  end
end
