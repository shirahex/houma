require "rails_helper"

RSpec.describe Favorite do
  include QuestionHelpers

  let(:user) { User.create!(email: "amine@example.com", password: "a long password") }
  let(:question) { create_question(author: user) }

  def at_the_same_time(times)
    Array.new(times) { Thread.new { yield } }.each(&:join)
  end

  it "counts one like when the same one arrives several times at once" do
    at_the_same_time(8) { described_class.add(user:, question: Question.find(question.id)) }

    expect(described_class.count).to eq(1)
    expect(question.reload.favorites_count).to eq(1)
  end

  it "removes one like when the same removal arrives several times at once" do
    described_class.add(user:, question:)

    at_the_same_time(8) { described_class.remove(user:, question: Question.find(question.id)) }

    expect(described_class.count).to eq(0)
    expect(question.reload.favorites_count).to eq(0)
  end

  it "keeps the date of the first like" do
    described_class.add(user:, question:)
    first_date = described_class.first.created_at
    described_class.add(user:, question:)

    expect(first_date).to be_within(5).of(Time.current)
    expect(described_class.first.created_at).to eq(first_date)
  end
end
