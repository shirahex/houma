require "rails_helper"

RSpec.describe "GET /api/v1/health" do
  it "answers ok when MongoDB is reachable" do
    get "/api/v1/health"

    expect(response).to have_http_status(:ok)
    expect(response.parsed_body).to eq("status" => "ok", "database" => "ok")
  end

  it "answers 503 when MongoDB is unreachable" do
    allow(Mongoid.default_client.database).to receive(:command).and_raise(Mongo::Error::SocketError)

    get "/api/v1/health"

    expect(response).to have_http_status(:service_unavailable)
    expect(response.parsed_body).to eq("status" => "error", "database" => "unreachable")
  end
end
