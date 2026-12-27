# A position on Earth.
#
# GeoJSON, the format of MongoDB, writes the longitude first. People and maps say the latitude first.
# This class is the only place that knows about the difference.
class GeoPoint
  # The radius used by MongoDB, so both give the same distances.
  EARTH_RADIUS_M = 6_378_100

  attr_reader :latitude, :longitude

  # Returns nil when the values are missing, are not numbers, or are not on Earth.
  def self.parse(latitude, longitude)
    latitude = Float(latitude, exception: false)
    longitude = Float(longitude, exception: false)
    return unless latitude&.between?(-90, 90) && longitude&.between?(-180, 180)

    new(latitude:, longitude:)
  end

  def initialize(latitude:, longitude:)
    @latitude = latitude
    @longitude = longitude
  end

  def to_geojson
    { "type" => "Point", "coordinates" => [ longitude, latitude ] }
  end

  # Haversine formula: the distance in a straight line over the surface of the Earth.
  def distance_to(other)
    from_latitude, to_latitude = radians(latitude), radians(other.latitude)
    half_latitude = (to_latitude - from_latitude) / 2
    half_longitude = radians(other.longitude - longitude) / 2

    a = Math.sin(half_latitude)**2 +
        Math.cos(from_latitude) * Math.cos(to_latitude) * Math.sin(half_longitude)**2
    2 * EARTH_RADIUS_M * Math.asin(Math.sqrt(a))
  end

  # Mongoid calls the next three methods to write, read and search a field of this type.
  def self.mongoize(value)
    value&.to_geojson
  end

  def self.demongoize(geojson)
    return unless geojson

    longitude, latitude = geojson["coordinates"]
    new(latitude:, longitude:)
  end

  def self.evolve(value)
    mongoize(value)
  end

  private

  def radians(degrees)
    degrees * Math::PI / 180
  end
end
