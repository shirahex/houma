# The questions already asked nearby that mean the same thing as a new title.
# The place filters first, in MongoDB. The meaning ranks second, in the Python service.
class SimilarQuestions
  RADIUS_M = 10_000
  MAX_CANDIDATES = 100
  MAX_RESULTS = 3

  def initialize(title:, center:, ranker: SimilarityRanker.new)
    @title = title.to_s.squish.first(120)
    @center = center
    @ranker = ranker
  end

  def questions
    return [] if @title.empty?

    ids = @ranker.similar_ids(@title, candidates).first(MAX_RESULTS)
    Question.in_order(ids.map { |id| BSON::ObjectId(id) }).each { |question| question.measure_from(@center) }
  end

  private

  def candidates
    Question.closest_to(@center, within_m: RADIUS_M, limit: MAX_CANDIDATES, fields: %w[title])
            .map { |row| { id: row["_id"].to_s, text: row["title"] } }
  end
end
