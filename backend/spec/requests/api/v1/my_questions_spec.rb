require "rails_helper"

RSpec.describe "My questions" do
  include QuestionHelpers

  let(:amine) { create_user }

  it "lists only the questions I asked, the newest first" do
    sign_in_as(amine)
    create_question(title: "older", author: amine, created_at: 2.days.ago)
    create_question(title: "newer", author: amine, created_at: 1.day.ago)
    create_question(title: "not mine", author: create_user(email: "salma@example.com"))

    get "/api/v1/me/questions"

    expect(response).to have_http_status(:ok)
    expect(json["questions"].pluck("title")).to eq(%w[newer older])
    expect(json).to include("page" => 1, "next_page" => false)
  end

  it "gives the distance when the position is known" do
    sign_in_as(amine)
    create_question(location: north_of_center(600), author: amine)

    get "/api/v1/me/questions", params: { lat: 33.595, lng: -7.61866 }
    expect(json["questions"].first).to include("distance_m" => 600, "within_reach" => true)

    get "/api/v1/me/questions"
    expect(json["questions"].first).to include("distance_m" => nil, "within_reach" => nil)
  end

  it "gives the questions by pages of 20" do
    sign_in_as(amine)
    21.times { create_question(author: amine) }

    get "/api/v1/me/questions"
    expect([ json["questions"].size, json["next_page"] ]).to eq([ 20, true ])

    get "/api/v1/me/questions", params: { page: 2 }
    expect([ json["questions"].size, json["next_page"] ]).to eq([ 1, false ])
  end

  it "needs an account" do
    get "/api/v1/me/questions"

    expect(response).to have_http_status(:unauthorized)
  end
end
