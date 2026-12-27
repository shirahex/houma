require "rails_helper"

RSpec.describe Question do
  include QuestionHelpers

  it "is valid with a title, a content, a place and an author" do
    expect(build_question).to be_valid
  end

  it "stores the location with the longitude first" do
    question = build_question(location: GeoPoint.new(latitude: 33.595, longitude: -7.61866))
    question.save!

    stored = described_class.collection.find(_id: question.id).first
    expect(stored["location"]).to eq("type" => "Point", "coordinates" => [ -7.61866, 33.595 ])
  end

  it "reaches the whole city when the author does not choose" do
    expect(build_question.reach_km).to eq(10)
  end

  it "accepts only the three reaches" do
    [ 1, 3, 10 ].each { |reach_km| expect(build_question(reach_km:)).to be_valid }
    [ 0, 2, 100, nil ].each { |reach_km| expect(build_question(reach_km:)).not_to be_valid }
  end

  it "refuses a title made of spaces" do
    expect(build_question(title: "   ")).not_to be_valid
  end

  it "refuses a title longer than 120 characters" do
    expect(build_question(title: "a" * 120)).to be_valid
    expect(build_question(title: "a" * 121)).not_to be_valid
  end
end
