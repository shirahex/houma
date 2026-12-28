require "rails_helper"

RSpec.describe Sound do
  it "recognizes the French words of Darija in Arabic letters" do
    { "plombier" => "بلومبي", "pharmacie" => "فارماسي", "telephone" => "تيليفون", "valise" => "باليزه", "sport" => "سبور", "taxi" => "طاكسي" }
      .each { |latin, arabic| expect(described_class.same?(latin, arabic)).to be(true), "#{latin} and #{arabic}" }
  end

  it "recognizes Darija in Latin letters, in both directions" do
    { "makina" => "ماكينه", "sarout" => "ساروت", "khiyat" => "خياط", "7anout" => "حانوت" }
      .each { |latin, arabic| expect(described_class.same?(arabic, latin)).to be(true), "#{latin} and #{arabic}" }
  end

  it "refuses another word, a very short word and two words in the same alphabet" do
    [ %w[savoir سفر], %w[surtout سيارات], %w[fin فين], %w[speaks سباك], %w[plombier plombi], %w[24 ٢٤] ]
      .each { |first, second| expect(described_class.same?(first, second)).to be(false), "#{first} and #{second}" }
  end
end
