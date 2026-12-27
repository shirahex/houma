# One page of the questions around a point, the closest first.
# MongoDB measures, filters and sorts. Ruby only receives the questions of the page.
class NearbyQuestions
  include Paginated

  DEFAULT_RADIUS_KM = 10
  MAX_RADIUS_KM = 50

  def initialize(center:, radius_km: nil, page: nil)
    @center = center
    @radius_km = (radius_km.presence || DEFAULT_RADIUS_KM).to_f.clamp(0, MAX_RADIUS_KM)
    self.page = page
  end

  def questions
    distances = rows_of_page.to_h { |row| [ row["_id"], row["distance_m"] ] }

    Question.in_order(distances.keys).each { |question| question.distance_m = distances[question.id] }
  end

  private

  def rows
    @rows ||= Question.collection.aggregate(pipeline).to_a
  end

  def pipeline
    [
      { "$geoNear" => {
        "near" => @center.to_geojson,
        "distanceField" => "distance_m",
        "maxDistance" => @radius_km * 1_000,
        "spherical" => true
      } },
      # Two questions at the same distance keep the same order on every page.
      { "$sort" => { "distance_m" => 1, "_id" => 1 } },
      { "$skip" => offset },
      { "$limit" => PAGE_SIZE + 1 },
      { "$project" => { "distance_m" => 1 } }
    ]
  end
end
