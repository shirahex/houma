# Chooses and sorts the questions that answer a search. Two scores work together, from 0 to 1:
#
# - WordSearch finds the words, even half written or with a mistake;
# - the optional service of the ai/ folder compares the meaning, so it also finds a question
#   written in another language.
class SearchRanking
  MAX_RESULTS = 10
  MAX_CLOSEST = 3
  # One good score is enough to be sure: more than half of the words, or a close meaning. The second
  # limit was chosen with: bin/rails search:evaluate
  MIN_WORDS = 0.5
  MIN_MEANING = 0.6

  # The candidates are { id:, title:, content: }, the closest place first.
  def initialize(text, candidates, ranker:, min_meaning: MIN_MEANING)
    @text = text
    @candidates = candidates
    @ranker = ranker
    @min_meaning = min_meaning
  end

  # The service sorts well, but its score alone cannot say that nothing answers the search. So when
  # no question is sure, the three closest are returned, and the interface says what they are.
  def ids
    sure? ? sure_ids.first(MAX_RESULTS) : closest_ids.first(MAX_CLOSEST)
  end

  def sure?
    sure_ids.any?
  end

  # False when the service did not answer: the interface says it.
  def by_meaning?
    !service_scores.nil?
  end

  private

  def sure_ids
    @sure_ids ||= sorted_ids.select { |id| words[id].positive? || meaning[id] >= @min_meaning }
  end

  def closest_ids
    by_meaning? ? sorted_ids : []
  end

  # The best sum of the two scores first. Between two equal sums, the closest place stays first.
  def sorted_ids
    @candidates.pluck(:id).sort_by.with_index { |id, index| [ -words[id] - meaning[id], index ] }
  end

  # Half of the words or less is often a small word like "pour", so it counts as nothing.
  def words
    @words ||= WordSearch.new(@text, @candidates).scores.transform_values { |score| score > MIN_WORDS ? score : 0 }
  end

  # Without the service every meaning is 0, and the words decide alone.
  def meaning
    @meaning ||= Hash.new(0).merge(service_scores || {})
  end

  def service_scores
    return @service_scores if defined?(@service_scores)

    @service_scores = @candidates.empty? ? {} : @ranker.search_scores(@text, texts)
  end

  def texts
    @candidates.map { |candidate| { id: candidate[:id], text: candidate.values_at(:title, :content).join(" ") } }
  end
end
