require "rails_helper"

RSpec.describe NearbyQuestions do
  include QuestionHelpers

  def nearby(**options)
    described_class.new(center: QuestionHelpers::CENTER, **options)
  end

  it "returns the closest question first, whatever the order of creation" do
    [ 2_000, 500, 1_000 ].each { |metres| create_question(title: "#{metres} m", location: north_of_center(metres)) }

    expect(nearby.questions.map(&:title)).to eq([ "500 m", "1000 m", "2000 m" ])
  end

  it "gives the distance in metres" do
    create_question(location: north_of_center(1_500))

    expect(nearby.questions.first.distance_m).to be_within(0.1).of(1_500)
  end

  it "measures like GeoPoint, for a real pair of places" do
    habous = GeoPoint.new(latitude: 33.57457, longitude: -7.59703)
    create_question(location: habous)

    expect(nearby.questions.first.distance_m).to be_within(0.1).of(QuestionHelpers::CENTER.distance_to(habous))
  end

  it "does not confuse latitude and longitude" do
    create_question(title: "east", location: GeoPoint.new(latitude: 33.595, longitude: -7.60866))
    create_question(title: "north", location: GeoPoint.new(latitude: 33.605, longitude: -7.61866))

    # In Casablanca, 0.01 degree is about 927 m to the east and 1113 m to the north.
    expect(nearby.questions.map { |question| [ question.title, question.distance_m.round ] })
      .to eq([ [ "east", 927 ], [ "north", 1_113 ] ])
  end

  it "leaves out the questions beyond the radius" do
    create_question(title: "inside", location: north_of_center(9_990))
    create_question(title: "outside", location: north_of_center(10_010))

    expect(nearby.questions.map(&:title)).to eq([ "inside" ])
    expect(nearby(radius_km: "11").questions.map(&:title)).to eq([ "inside", "outside" ])
  end

  it "never searches beyond the maximum radius" do
    create_question(location: north_of_center(60_000))

    expect(nearby(radius_km: "1000").questions).to be_empty
  end

  it "sorts by id the questions at the same distance, so the order never changes" do
    ids = Array.new(5) { BSON::ObjectId.new }.sort
    ids.reverse_each { |id| create_question(_id: id) }

    expect(nearby.questions.map(&:id)).to eq(ids)
  end

  describe "pages" do
    before { 25.times { |number| create_question(title: "Question #{number}") } }

    it "gives every question once, even when all the distances are equal" do
      first, second = nearby(page: 1), nearby(page: 2)

      expect(first.questions.size).to eq(20)
      expect(second.questions.size).to eq(5)
      expect((first.questions + second.questions).map(&:id).uniq.size).to eq(25)
    end

    it "says if there is a next page" do
      expect(nearby(page: 1).next_page?).to be(true)
      expect(nearby(page: 2).next_page?).to be(false)
    end

    it "reads a wrong page number as the first page" do
      expect(nearby(page: "-3").page).to eq(1)
      expect(nearby(page: "abc").page).to eq(1)
    end
  end

  it "loads all the authors in one request, not one per question" do
    3.times do |number|
      author = User.create!(email: "author#{number}@example.com", password: "a long password", display_name: "A#{number}")
      create_question(author:)
    end

    names = nil
    reads = MongoRequests.count_reads("users") do
      names = nearby.questions.map { |question| question.author.display_name }
    end

    expect(names).to contain_exactly("A0", "A1", "A2")
    expect(reads).to eq(1)
  end
end
