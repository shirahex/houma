require "rails_helper"
require Rails.root.join("lib/first_start")

RSpec.describe FirstStart do
  it "loads the demo once, even when the app starts again" do
    described_class.run
    questions = Question.count
    Question.first.delete
    described_class.run

    expect(questions).to eq(40)
    expect(Question.count).to eq(39)
  end

  it "tries again after a failure" do
    allow_any_instance_of(DemoData).to receive(:load).and_raise("no")
    expect { described_class.run }.to raise_error("no")
    RSpec::Mocks.space.reset_all

    described_class.run

    expect(Question.count).to eq(40)
  end
end
