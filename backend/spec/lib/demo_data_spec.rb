require "rails_helper"
require Rails.root.join("lib/demo_data")

RSpec.describe DemoData do
  let(:casablanca) { GeoPoint.new(latitude: 33.59062, longitude: -7.61391) }

  before { described_class.new.load }

  it "gives a first page full of questions around the centre of Casablanca" do
    nearby = NearbyQuestions.new(center: casablanca)

    expect(nearby.questions.size).to eq(Paginated::PAGE_SIZE)
    expect(nearby).to be_next_page
  end

  it "lets the two demo accounts sign in" do
    %w[amine salma].each do |name|
      expect(User.find_by_email("#{name}@houma.example").authenticate("houma-demo")).to be_truthy
    end
  end

  it "keeps the counters equal to what is stored" do
    Question.each do |question|
      expect(question.answers_count).to eq(Answer.where(question:).count)
      expect(question.favorites_count).to eq(Favorite.where(question:).count)
    end
  end

  it "changes nothing when it is loaded again, even after a like was removed" do
    counts = -> { [ User, Question, Answer, Favorite ].map(&:count) }
    liked = Favorite.first
    Favorite.remove(user: liked.user, question: liked.question)

    expect { described_class.new.load }.not_to change(&counts)
  end
end
