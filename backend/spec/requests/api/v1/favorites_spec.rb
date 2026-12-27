require "rails_helper"

RSpec.describe "Favorites" do
  include QuestionHelpers

  let(:amine) { create_user }
  let(:question) { create_question(author: create_user(email: "author@example.com")) }

  def like(liked)
    put "/api/v1/questions/#{liked.id}/favorite"
  end

  def unlike(liked)
    delete "/api/v1/questions/#{liked.id}/favorite"
  end

  context "when signed in" do
    before { sign_in_as(amine) }

    it "likes a question. Repeating it changes nothing" do
      2.times do
        like(question)
        expect(response).to have_http_status(:no_content)
      end

      expect(question.reload.favorites_count).to eq(1)
    end

    it "unlikes a question. Repeating it changes nothing" do
      like(question)

      2.times do
        unlike(question)
        expect(response).to have_http_status(:no_content)
      end

      expect(question.reload.favorites_count).to eq(0)
    end

    it "does not touch the like of someone else" do
      Favorite.add(user: create_user(email: "salma@example.com"), question:)

      unlike(question)

      expect(question.reload.favorites_count).to eq(1)
    end

    it "answers 404 for an unknown question" do
      put "/api/v1/questions/#{BSON::ObjectId.new}/favorite"

      expect(response).to have_http_status(:not_found)
    end

    it "lists only my favorites, the last like first" do
      first, second, other = %w[first second other].map { |title| create_question(title:, author: amine) }
      Favorite.add(user: create_user(email: "salma@example.com"), question: other)
      like(second)
      like(first)

      get "/api/v1/favorites"

      expect(response).to have_http_status(:ok)
      expect(json["questions"].pluck("title", "favorite")).to eq([ [ "first", true ], [ "second", true ] ])
      expect(json).to include("page" => 1, "next_page" => false)
    end

    it "gives the distance of my favorites when the position is known" do
      like(create_question(location: north_of_center(600), author: amine))

      get "/api/v1/favorites", params: { lat: 33.595, lng: -7.61866 }
      expect(json["questions"].first).to include("distance_m" => 600, "within_reach" => true)

      get "/api/v1/favorites"
      expect(json["questions"].first).to include("distance_m" => nil, "within_reach" => nil)
    end

    it "gives the favorites by pages of 20" do
      21.times { like(create_question(author: amine)) }

      get "/api/v1/favorites"
      expect([ json["questions"].size, json["next_page"] ]).to eq([ 20, true ])

      get "/api/v1/favorites", params: { page: 2 }
      expect([ json["questions"].size, json["next_page"] ]).to eq([ 1, false ])
    end

    it "marks my favorites in the list of nearby questions, with one request" do
      liked = create_question(location: north_of_center(100), author: amine)
      create_question(location: north_of_center(200), author: amine)
      like(liked)

      reads = MongoRequests.count_reads("favorites") { get "/api/v1/questions", params: { lat: 33.595, lng: -7.61866 } }

      expect(json["questions"].pluck("favorite", "favorites_count")).to eq([ [ true, 1 ], [ false, 0 ] ])
      expect(reads).to eq(1)
    end
  end

  it "needs an account" do
    [ -> { like(question) }, -> { unlike(question) }, -> { get "/api/v1/favorites" } ].each do |request|
      request.call
      expect(response).to have_http_status(:unauthorized)
    end
  end
end
