require "rails_helper"

RSpec.describe SearchRanking do
  let(:candidates) do
    [
      { id: "school", title: "Inscrire un enfant en cours d'année ?", content: "En février." },
      { id: "darija", title: "Un cours de darija ?", content: "Pour débuter." },
      { id: "swimming", title: "Swimming lessons for adults?", content: "I never learned." },
      { id: "pharmacy", title: "Une pharmacie ?", content: "Ce soir." }
    ]
  end

  def ranking(text, scores)
    described_class.new(text, candidates, ranker: instance_double(SimilarityRanker, search_scores: scores))
  end

  it "sends the title and the content to the service" do
    ranker = instance_double(SimilarityRanker)
    expect(ranker).to receive(:search_scores).once
      .with("natation", include({ id: "swimming", text: "Swimming lessons for adults? I never learned." })).and_return({})

    described_class.new("natation", candidates, ranker:).ids
  end

  it "keeps the questions with the words or with the meaning, the best sum first" do
    ranking = ranking("cours", { "school" => 0.1, "darija" => 0.6, "swimming" => 0.7, "pharmacy" => 0.2 })

    expect(ranking.ids).to eq(%w[darija school swimming])
    expect(ranking.sure?).to be(true)
  end

  it "gives the three closest when no question is sure, and says it" do
    ranking = ranking("natation", { "school" => 0.2, "darija" => 0.3, "swimming" => 0.5, "pharmacy" => 0.1 })

    expect(ranking.ids).to eq(%w[swimming darija school])
    expect(ranking.sure?).to be(false)
    expect(ranking.by_meaning?).to be(true)
  end

  it "searches the words alone when the service is off, and says it" do
    ranking = ranking("cours", nil)

    expect(ranking.ids).to eq(%w[school darija])
    expect(ranking.by_meaning?).to be(false)
    expect(ranking("restaurant", nil).ids).to eq([])
  end

  it "shows 10 questions at most" do
    many = Array.new(12) { |index| { id: index.to_s, title: "Pharmacie", content: "" } }
    ranker = instance_double(SimilarityRanker, search_scores: {})

    expect(described_class.new("pharmacie", many, ranker:).ids).to eq(("0".."9").to_a)
  end
end
