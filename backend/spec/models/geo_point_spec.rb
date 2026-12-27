require "rails_helper"

RSpec.describe GeoPoint do
  let(:casablanca) { described_class.new(latitude: 33.595, longitude: -7.61866) }

  it "writes the longitude first, as GeoJSON requires" do
    expect(casablanca.to_geojson).to eq("type" => "Point", "coordinates" => [ -7.61866, 33.595 ])
  end

  it "comes back the same after a trip to the database format" do
    point = described_class.demongoize(described_class.mongoize(casablanca))

    expect([ point.latitude, point.longitude ]).to eq([ 33.595, -7.61866 ])
  end

  describe ".parse" do
    it "accepts numbers and numbers written as text" do
      expect(described_class.parse("33.595", -7.61866).latitude).to eq(33.595)
    end

    it "refuses what is not a position on Earth" do
      expect(described_class.parse(nil, -7.6)).to be_nil
      expect(described_class.parse("here", -7.6)).to be_nil
      expect(described_class.parse(90.1, 0)).to be_nil
      expect(described_class.parse(0, -180.1)).to be_nil
    end
  end

  describe "#distance_to" do
    it "measures one degree of latitude, which is 1/360 of the circle around the Earth" do
      one_degree = 2 * Math::PI * 6_378_100 / 360
      north = described_class.new(latitude: 34.595, longitude: -7.61866)

      expect(casablanca.distance_to(north)).to be_within(0.01).of(one_degree)
    end

    it "measures a degree of longitude as shorter in Casablanca than on the equator" do
      east = described_class.new(latitude: 33.595, longitude: -6.61866)
      equator = described_class.new(latitude: 0, longitude: 0)
      equator_east = described_class.new(latitude: 0, longitude: 1)

      expect(casablanca.distance_to(east) / equator.distance_to(equator_east))
        .to be_within(0.001).of(Math.cos(33.595 * Math::PI / 180))
    end

    it "is zero for the same point" do
      expect(casablanca.distance_to(casablanca)).to eq(0)
    end
  end
end
