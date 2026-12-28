require "rails_helper"

RSpec.describe WordSearch do
  let(:candidates) do
    [
      { id: "pharmacy", title: "Une pharmacie de garde ?", content: "Elle doit ouvrir ce soir." },
      { id: "darija", title: "Un cours de darija ?", content: "Je me perds dans les taxis." },
      { id: "gym", title: "Une salle de sport ?", content: "Avec des cours le soir, tous les jours." },
      { id: "nursery", title: "أين أجد حضانة للأطفال؟", content: "ابنتي عمرها سنتان." }
    ]
  end

  def scores(text) = described_class.new(text, candidates).scores
  def found(text) = scores(text).select { |_, score| score.positive? }.keys

  it "gives 1 for a word of the title, and less for a word of the content" do
    expect(scores("cours")).to eq("pharmacy" => 0, "darija" => 1, "gym" => 0.7, "nursery" => 0)
  end

  it "gives the share of the words that the question contains" do
    expect(scores("cours darija")["darija"]).to eq(1)
    expect(scores("cours piano")["darija"]).to eq(0.5)
  end

  it "finds a word from its first letters, and prefers the whole word" do
    expect(found("cour")).to eq(%w[darija gym])
    expect(found("pharm")).to eq(%w[pharmacy])
    expect(scores("pharm")["pharmacy"]).to be < scores("pharmaci")["pharmacy"]
  end

  it "ignores accents, capitals and one plural" do
    expect(found("PHARMACIÉS")).to eq(%w[pharmacy])
  end

  it "accepts a mistake, but only when nobody wrote the word this way" do
    expect(found("farmacie")).to eq(%w[pharmacy])
    expect(found("cours")).to eq(%w[darija gym])
    expect(found("jour")).to eq(%w[gym])
  end

  it "finds a word written in the other alphabet" do
    plumber = [ { id: "plumber", title: "شكون يعرف شي بلومبي مزيان؟", content: "" } ]

    %w[plombier plombi].each { |text| expect(described_class.new(text, plumber).scores).to eq("plumber" => 0.7) }
    expect(found("فارماسي")).to eq(%w[pharmacy])
  end

  it "does not correct a word that is only a little similar" do
    bakery = described_class.new("piano boucherie", [ { id: "bread", title: "Une boulangerie avec du pain ?", content: "" } ])

    expect(bakery.scores).to eq("bread" => 0)
  end

  it "reads the Arabic letters that people often replace, and ignores the article" do
    expect(found("حضانه")).to eq(%w[nursery])
    expect(found("الحضانة")).to eq(%w[nursery])
  end

  it "finds nothing for another word, a very short word or no word" do
    [ "restaurant", "de", "", "?!" ].each { |text| expect(found(text)).to eq([]) }
  end
end
