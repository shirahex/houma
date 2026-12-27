require "rails_helper"

RSpec.describe "/api/v1/questions/:question_id/answers" do
  include QuestionHelpers

  let(:author) { create_user(email: "author@example.com") }
  let(:salma) { create_user(email: "salma@example.com", display_name: "Salma") }
  let(:question) { create_question(author:) }
  let(:path) { "/api/v1/questions/#{question.id}/answers" }

  def answer_from(position, content: "Oui, au coin de la rue.", to: path)
    post_json to, content:, location: { lat: position.latitude, lng: position.longitude }
  end

  describe "POST" do
    context "when signed in" do
      before { sign_in_as(salma) }

      it "adds the answer and counts it" do
        answer_from(north_of_center(740))

        expect(response).to have_http_status(:created)
        expect(json).to include("content" => "Oui, au coin de la rue.", "distance_m" => 700,
                                "author" => { "id" => salma.id.to_s, "display_name" => "Salma" })
        expect(question.reload.answers_count).to eq(1)
      end

      # The position is real here, so these specs also cover the measure done by the server.
      [ 1, 3, 10 ].each do |reach_km|
        it "accepts people 5 m inside a reach of #{reach_km} km and refuses them 5 m outside" do
          question.update!(reach_km:)

          answer_from(north_of_center(reach_km * 1_000 - 5))
          expect(response).to have_http_status(:created)

          answer_from(north_of_center(reach_km * 1_000 + 5))
          expect(response).to have_http_status(:forbidden)
          expect(json["error"]).to include("code" => "too_far",
                                           "message" => "Only people within #{reach_km} km can answer this question.")

          expect(question.reload.answers_count).to eq(1)
          expect(Answer.count).to eq(1)
        end
      end

      it "ignores a distance sent by the browser" do
        far = north_of_center(20_000)

        post_json path, content: "I am close, believe me", distance_m: 0, location: { lat: far.latitude, lng: far.longitude }

        expect(response).to have_http_status(:forbidden)
      end

      it "never stores the position of the person who answers" do
        answer_from(north_of_center(740))

        stored = Answer.collection.find.first
        expect(stored.keys).to contain_exactly("_id", "content", "distance_m", "question_id", "author_id", "created_at", "updated_at")
        expect(stored["distance_m"]).to eq(700)
      end

      it "asks for a position when it is missing or impossible" do
        [ nil, "Gauthier", {}, { lat: 95, lng: 0 } ].each do |location|
          post_json path, content: "Oui", location: location

          expect(response).to have_http_status(:unprocessable_content)
          expect(json.dig("error", "code")).to eq("location_required")
        end
      end

      it "refuses an empty answer and does not count it" do
        answer_from(north_of_center(0), content: "   ")

        expect(response).to have_http_status(:unprocessable_content)
        expect(field_codes("content")).to eq([ "blank" ])
        expect(question.reload.answers_count).to eq(0)
      end

      it "answers 404 for an unknown question" do
        answer_from(north_of_center(0), to: "/api/v1/questions/#{BSON::ObjectId.new}/answers")

        expect(response).to have_http_status(:not_found)
      end
    end

    it "needs an account" do
      answer_from(north_of_center(0))

      expect(response).to have_http_status(:unauthorized)
      expect(Answer.count).to eq(0)
    end
  end

  describe "GET" do
    def add_answer(number, author: salma)
      Answer.create!(content: "Answer #{number}", question:, author:, distance_m: 0, created_at: Time.current + number)
    end

    it "lists the answers of this question for a visitor, the oldest first" do
      [ 3, 1, 2 ].each { |number| add_answer(number) }
      Answer.create!(content: "Elsewhere", question: create_question(author:), author: salma, distance_m: 0)

      get path

      expect(response).to have_http_status(:ok)
      expect(json["answers"].pluck("content")).to eq([ "Answer 1", "Answer 2", "Answer 3" ])
      expect(json).to include("page" => 1, "next_page" => false)
      expect(response.body).not_to include("salma@example.com")
    end

    it "gives the answers by pages of 20" do
      21.times { |number| add_answer(number) }

      get path
      expect([ json["answers"].size, json["next_page"] ]).to eq([ 20, true ])

      get path, params: { page: 2 }
      expect([ json["answers"].size, json["next_page"] ]).to eq([ 1, false ])
    end

    it "loads all the authors in one request" do
      3.times { |number| add_answer(number, author: create_user(email: "u#{number}@example.com")) }

      expect(MongoRequests.count_reads("users") { get path }).to eq(1)
    end
  end
end
