require "rails_helper"

RSpec.describe AnswerPolicy do
  include QuestionHelpers

  { 1 => 1_000, 3 => 3_000, 10 => 10_000 }.each do |reach_km, limit_m|
    context "when the question reaches #{reach_km} km" do
      let(:question) { build_question(reach_km:) }

      it "accepts an answer from the exact limit" do
        expect(described_class.new(question, distance_m: limit_m)).to be_allowed
      end

      it "accepts an answer from the place itself" do
        expect(described_class.new(question, distance_m: 0)).to be_allowed
      end

      it "refuses an answer from just beyond the limit" do
        expect(described_class.new(question, distance_m: limit_m + 0.01)).not_to be_allowed
      end
    end
  end
end
