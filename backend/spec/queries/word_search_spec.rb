require "rails_helper"

RSpec.describe WordSearch do
  let(:candidates) do
    [
      { id: "near", text: "Un chat perdu" },
      { id: "vet", text: "Un vétérinaire patient pour un chat ?" },
      { id: "far", text: "Un chat à donner" }
    ]
  end

  def ids(text) = described_class.new(text).ids(candidates)

  it "puts the most words first, then keeps the order of the distance" do
    expect(ids("vétérinaire chat")).to eq(%w[vet near far])
  end

  it "ignores accents and capitals, in every alphabet" do
    expect(ids("VETERINAIRE")).to eq(%w[vet])
    expect(described_class.new("أين").ids([ { id: "a", text: "اين توجد صيدلية؟" } ])).to eq(%w[a])
  end

  it "needs half of the words, and ignores the very short ones" do
    expect(ids("vétérinaire pour chien dimanche")).to eq(%w[vet])
    expect(ids("vétérinaire chien dimanche")).to eq([])
    expect(ids("un")).to eq([])
  end
end
