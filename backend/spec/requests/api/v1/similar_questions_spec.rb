require "rails_helper"

RSpec.describe "GET /api/v1/questions/similar" do
  include QuestionHelpers

  let(:ranker) { instance_double(SimilarityRanker) }

  before { allow(SimilarityRanker).to receive(:new).and_return(ranker) }

  def ask(title: "Une pharmacie de nuit ?", **position)
    get "/api/v1/questions/similar", params: { title:, lat: 33.595, lng: -7.61866, **position }
  end

  def titles
    response.parsed_body["questions"].pluck("title")
  end

  it "sends the questions within 10 km, the closest first, and keeps the order of the service" do
    far = create_question(title: "Far", location: north_of_center(9_000))
    near = create_question(title: "Near", location: north_of_center(100))
    create_question(title: "Too far", location: north_of_center(10_100))
    expect(ranker).to receive(:similar_ids)
      .with("Une pharmacie de nuit ?", [ { id: near.id.to_s, text: "Near" }, { id: far.id.to_s, text: "Far" } ])
      .and_return([ far.id.to_s, near.id.to_s ])

    ask

    expect(response).to have_http_status(:ok)
    expect(titles).to eq(%w[Far Near])
    expect(response.parsed_body["questions"].first["distance_m"]).to be_within(1).of(9_000)
  end

  it "shows three questions at most" do
    allow(ranker).to receive(:similar_ids).and_return(Array.new(5) { create_question.id.to_s })

    ask

    expect(titles.size).to eq(3)
  end

  it "gives an empty list when the service finds nothing or is off" do
    allow(ranker).to receive(:similar_ids).and_return([])

    ask

    expect(response).to have_http_status(:ok)
    expect(titles).to eq([])
  end

  it "does not call the service without a title" do
    expect(ranker).not_to receive(:similar_ids)

    ask(title: " ")

    expect(titles).to eq([])
  end

  it "needs a position" do
    ask(lat: nil)

    expect(response).to have_http_status(:unprocessable_content)
  end
end
