require "rails_helper"

RSpec.describe "Logs" do
  include QuestionHelpers

  it "never contain what a person searches" do
    get "/api/v1/questions/search", params: { text: "pharmacie" }
    expect(request.filtered_path).to eq("/api/v1/questions/search?text=[FILTERED]")
  end

  it "never contain the position of a person" do
    get "/api/v1/questions", params: { lat: 33.595, lng: -7.61866 }
    expect(request.filtered_path).to eq("/api/v1/questions?lat=[FILTERED]&lng=[FILTERED]")

    sign_in_as(create_user)
    post_json "/api/v1/questions/#{create_question.id}/answers", content: "Oui.", location: { lat: 33.595, lng: -7.61866 }
    expect(request.filtered_parameters["location"]).to eq("lat" => "[FILTERED]", "lng" => "[FILTERED]")
  end
end
