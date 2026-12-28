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

  it "sends the title and the content of the nearby questions, and gives the best scores first" do
    far = create_question(title: "Far", content: "b", location: north_of_center(9_000))
    near = create_question(title: "Near", content: "a", location: north_of_center(100))
    create_question(title: "Too far", location: north_of_center(10_100))
    expect(ranker).to receive(:search_scores).once
      .with("pharmacie", [ { id: near.id.to_s, text: "Near a" }, { id: far.id.to_s, text: "Far b" } ])
      .and_return(far.id.to_s => 0.9, near.id.to_s => 0.8)

    search

    expect(response).to have_http_status(:ok)
    expect(titles).to eq(%w[Far Near])
    expect(json).to include("by_meaning" => true, "sure" => true)
    expect(json["questions"].first["distance_m"]).to be_within(1).of(9_000)
  end

  it "finds the words when the service gives low scores, with half a word or a mistake" do
    allow(ranker).to receive(:search_scores).and_return({})
    create_question(title: "Une pharmacie de garde ?")
    create_question(title: "Un plombier ?", content: "Une fuite.")

    %w[pharmacie pharm farmacie].each do |text|
      search(text)

      expect(titles).to eq([ "Une pharmacie de garde ?" ])
    end
  end

  it "gives the closest questions when nothing is sure, and says it" do
    allow(ranker).to receive(:search_scores) { |_, candidates| candidates.to_h { |candidate| [ candidate[:id], 0.4 ] } }
    4.times { create_question }

    search("natation")

    expect(titles.size).to eq(3)
    expect(json["sure"]).to be(false)
  end

  it "says when the service is off" do
    allow(ranker).to receive(:search_scores).and_return(nil)
    create_question(title: "Une pharmacie de garde ?")

    search

    expect(titles).to eq([ "Une pharmacie de garde ?" ])
    expect(json["by_meaning"]).to be(false)
  end

  it "finds nothing without words, and does not call the service" do
    expect(ranker).not_to receive(:search_scores)

    search(" ")

    expect(titles).to eq([])
  end

  it "needs a position" do
    search(lat: nil)

    expect(response).to have_http_status(:unprocessable_content)
  end
end
