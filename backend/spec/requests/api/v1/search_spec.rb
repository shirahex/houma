require "rails_helper"

RSpec.describe "GET /api/v1/questions/search" do
  include QuestionHelpers

  let(:ranker) { instance_double(SimilarityRanker) }

  before { allow(SimilarityRanker).to receive(:new).and_return(ranker) }

  def search(text = "pharmacie", **position)
    get "/api/v1/questions/search", params: { text:, lat: 33.595, lng: -7.61866, **position }
  end

  def titles
    json["questions"].pluck("title")
  end

  it "sends the title and the content of the nearby questions, and keeps the order of the service" do
    far = create_question(title: "Far", content: "b", location: north_of_center(9_000))
    near = create_question(title: "Near", content: "a", location: north_of_center(100))
    create_question(title: "Too far", location: north_of_center(10_100))
    expect(ranker).to receive(:search_ids).once
      .with("pharmacie", [ { id: near.id.to_s, text: "Near a" }, { id: far.id.to_s, text: "Far b" } ])
      .and_return([ far.id.to_s, near.id.to_s ])

    search

    expect(response).to have_http_status(:ok)
    expect(titles).to eq(%w[Far Near])
    expect(json["by_meaning"]).to be(true)
    expect(json["questions"].first["distance_m"]).to be_within(1).of(9_000)
  end

  it "searches the words when the service is off, and says it" do
    allow(ranker).to receive(:search_ids).and_return(nil)
    create_question(title: "Une pharmacie de garde ?")
    create_question(title: "Un plombier ?", content: "Une fuite.")

    search

    expect(titles).to eq([ "Une pharmacie de garde ?" ])
    expect(json["by_meaning"]).to be(false)
  end

  it "does not search the words when the service answers that there is nothing" do
    allow(ranker).to receive(:search_ids).and_return([])
    create_question(title: "Une pharmacie de garde ?")

    search

    expect(titles).to eq([])
  end

  it "shows 10 questions at most" do
    allow(ranker).to receive(:search_ids).and_return(Array.new(12) { create_question.id.to_s })

    search

    expect(titles.size).to eq(10)
  end

  it "finds nothing without words, and does not call the service" do
    expect(ranker).not_to receive(:search_ids)

    search(" ")

    expect(titles).to eq([])
  end

  it "needs a position" do
    search(lat: nil)

    expect(response).to have_http_status(:unprocessable_content)
  end
end
