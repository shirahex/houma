# One page of the questions around a point, the closest first.
# MongoDB measures, filters and sorts. Ruby only receives the questions of the page.
class NearbyQuestions
  PAGE_SIZE = 20
  DEFAULT_RADIUS_KM = 10
  MAX_RADIUS_KM = 50

  attr_reader :page

  def initialize(center:, radius_km: nil, page: nil)
    @center = center
    @radius_km = (radius_km.presence || DEFAULT_RADIUS_KM).to_f.clamp(0, MAX_RADIUS_KM)
    @page = page.to_i.clamp(1, 1_000)
  end

  def questions
    found = rows.first(PAGE_SIZE)
    by_id = Question.includes(:author).in(id: found.pluck("_id")).index_by(&:id)

    found.filter_map do |row|
      by_id[row["_id"]]&.tap { |question| question.distance_m = row["distance_m"] }
    end
  end

  def next_page?
    rows.size > PAGE_SIZE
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
      { "$skip" => (page - 1) * PAGE_SIZE },
      # One more than the page, to know if there is a next one without counting everything.
      { "$limit" => PAGE_SIZE + 1 },
      { "$project" => { "distance_m" => 1 } }
    ]
  end
end
