# The nearby questions that answer a search of a few words. MongoDB selects them by distance, then
# SearchRanking chooses the ones to show.
class QuestionSearch
  RADIUS_M = 10_000
  MAX_CANDIDATES = 100
  # The model reads about this much of a text, and ignores the rest.
  MAX_CONTENT = 500

  delegate :by_meaning?, to: :ranking

  def initialize(text:, center:, ranker: SimilarityRanker.new)
    @text = text.to_s.squish.first(120)
    @center = center
    @ranker = ranker
  end

  def questions
    Question.in_order(ranking.ids.map { |id| BSON::ObjectId(id) }).each { |question| question.measure_from(@center) }
  end

  private

  def ranking
    @ranking ||= SearchRanking.new(@text, candidates, ranker: @ranker)
  end

  def candidates
    return [] if @text.empty?

    Question.closest_to(@center, within_m: RADIUS_M, limit: MAX_CANDIDATES, fields: %w[title content])
            .map { |row| { id: row["_id"].to_s, title: row["title"], content: row["content"].first(MAX_CONTENT) } }
  end
end
