require "rails_helper"

RSpec.describe "/api/v1/questions" do
  include QuestionHelpers

  let(:body) do
    { title: "Une pharmacie ouverte la nuit ?", content: "Je viens d'arriver.", place_name: "Gauthier",
      location: { lat: 33.58983, lng: -7.63063 } }
  end

  describe "POST" do
    it "creates a question signed by the current user" do
      amine = create_user(display_name: "Amine")
      sign_in_as(amine)

      post_json "/api/v1/questions", body.merge(reach_km: 3)

      expect(response).to have_http_status(:created)
      expect(json).to include("title" => body[:title], "place_name" => "Gauthier", "reach_km" => 3,
                              "location" => { "lat" => 33.58983, "lng" => -7.63063 },
                              "author" => { "id" => amine.id.to_s, "display_name" => "Amine" },
                              "answers_count" => 0, "favorites_count" => 0, "distance_m" => nil)
    end

    it "needs an account" do
      post_json "/api/v1/questions", body

      expect(response).to have_http_status(:unauthorized)
      expect(Question.count).to eq(0)
    end

    it "says which fields are wrong" do
      sign_in_as(create_user)

      post_json "/api/v1/questions", reach_km: 5, location: { lat: 200, lng: 0 }

      expect(response).to have_http_status(:unprocessable_content)
      expect(json.dig("error", "fields").keys).to contain_exactly("title", "content", "place_name", "location", "reach_km")
      expect(field_codes("location")).to eq([ "blank" ])
      expect(field_codes("reach_km")).to eq([ "inclusion" ])
    end

    it "accepts a location that is not an object as a missing location" do
      sign_in_as(create_user)

      post_json "/api/v1/questions", body.merge(location: "Gauthier")

      expect(response).to have_http_status(:unprocessable_content)
      expect(field_codes("location")).to eq([ "blank" ])
    end

    it "ignores the fields the author must not choose" do
      amine = create_user
      other = create_user(email: "salma@example.com")
      sign_in_as(amine)

      post_json "/api/v1/questions", body.merge(author_id: other.id.to_s, favorites_count: 99)

      expect(Question.first.author).to eq(amine)
      expect(Question.first.favorites_count).to eq(0)
    end
  end

  describe "GET" do
    it "lists the questions by distance for a visitor" do
      create_question(title: "far", location: north_of_center(3_000))
      create_question(title: "near", location: north_of_center(400))

      get "/api/v1/questions", params: { lat: 33.595, lng: -7.61866 }

      expect(response).to have_http_status(:ok)
      expect(json["questions"].map { |question| question.values_at("title", "distance_m") })
        .to eq([ [ "near", 400 ], [ "far", 3_000 ] ])
      expect(json).to include("page" => 1, "next_page" => false)
    end

    it "says if the visitor is close enough to answer" do
      create_question(title: "too far", reach_km: 1, location: north_of_center(1_500))
      create_question(title: "close enough", reach_km: 3, location: north_of_center(2_000))

      get "/api/v1/questions", params: { lat: 33.595, lng: -7.61866 }

      expect(json["questions"].pluck("title", "within_reach")).to eq([ [ "too far", false ], [ "close enough", true ] ])
    end

    it "never shows the email of an author" do
      create_question(author: create_user(email: "private@example.com"))

      get "/api/v1/questions", params: { lat: 33.595, lng: -7.61866 }

      expect(json["questions"].size).to eq(1)
      expect(response.body).not_to include("private@example.com")
      expect(response.body).not_to include("password")
    end

    it "asks for a position when it is missing or impossible" do
      [ {}, { lat: 33.5 }, { lat: "abc", lng: 1 }, { lat: 95, lng: 1 } ].each do |params|
        get("/api/v1/questions", params:)

        expect(response).to have_http_status(:unprocessable_content)
        expect(json.dig("error", "code")).to eq("location_required")
      end
    end
  end

  describe "GET /:id" do
    it "returns the question, with the distance when the position is given" do
      question = create_question(location: north_of_center(700))

      get "/api/v1/questions/#{question.id}", params: { lat: 33.595, lng: -7.61866 }
      expect(json).to include("id" => question.id.to_s, "distance_m" => 700)

      get "/api/v1/questions/#{question.id}"
      expect(json["distance_m"]).to be_nil
    end

    it "answers 404 for an unknown or impossible id" do
      [ BSON::ObjectId.new.to_s, "abc" ].each do |id|
        get "/api/v1/questions/#{id}"

        expect(response).to have_http_status(:not_found)
        expect(json.dig("error", "code")).to eq("not_found")
      end
    end
  end
end
