# Finds the nearby questions that answer a few words, whatever their language.
class QuestionSearch
  RADIUS_M = 10_000
  MAX_CANDIDATES = 100
  MAX_RESULTS = 10
  # The model reads about this much of a text, and ignores the rest.
  MAX_TEXT = 600

  def initialize(text:, center:, ranker: SimilarityRanker.new)
    @text = text.to_s.squish.first(120)
    @center = center
    @ranker = ranker
  end

  def questions
    ids = (ids_by_meaning || WordSearch.new(@text).ids(candidates)).first(MAX_RESULTS)
    Question.in_order(ids.map { |id| BSON::ObjectId(id) }).each { |question| question.measure_from(@center) }
  end

  # False when the optional service did not answer: the interface says it.
  def by_meaning?
    !ids_by_meaning.nil?
  end

  private

  def ids_by_meaning
    return @ids_by_meaning if defined?(@ids_by_meaning)

    @ids_by_meaning = @text.empty? ? [] : @ranker.search_ids(@text, candidates)
  end

  def candidates
    @candidates ||= Question.closest_to(@center, within_m: RADIUS_M, limit: MAX_CANDIDATES, fields: %w[title content])
                            .map { |row| { id: row["_id"].to_s, text: row.values_at("title", "content").join(" ").first(MAX_TEXT) } }
  end
end
