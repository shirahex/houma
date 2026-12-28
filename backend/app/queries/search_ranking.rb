# Chooses and sorts the questions that answer a search. Two scores work together, from 0 to 1:
#
# - WordSearch finds the words, even half written or with a mistake;
# - the optional service of the ai/ folder compares the meaning, so it also finds a question
#   written in another language.
class SearchRanking
  MAX_RESULTS = 10
  # One good score is enough. Both limits were chosen with: bin/rails search:evaluate
  MIN_WORDS = 0.5
  MIN_MEANING = 0.55

  # The candidates are { id:, title:, content: }, the closest place first.
  def initialize(text, candidates, ranker:, min_words: MIN_WORDS, min_meaning: MIN_MEANING)
    @text = text
    @candidates = candidates
    @ranker = ranker
    @min_words = min_words
    @min_meaning = min_meaning
  end

  # The best sum of the two scores first. Between two equal sums, the closest place stays first.
  def ids
    @candidates.pluck(:id).select { |id| words[id] > @min_words || meaning[id] >= @min_meaning }
               .sort_by.with_index { |id, index| [ -words[id] - meaning[id], index ] }
               .first(MAX_RESULTS)
  end

  # False when the service did not answer: the interface says it.
  def by_meaning?
    !service_scores.nil?
  end

  private

  def words
    @words ||= WordSearch.new(@text, @candidates).scores
  end

  # Without the service every meaning is 0, and the words decide alone.
  def meaning
    @meaning ||= Hash.new(0).merge(service_scores || {})
  end

  def service_scores
    return @service_scores if defined?(@service_scores)

    @service_scores = @candidates.empty? ? {} : @ranker.search_scores(@text, @candidates)
  end
end
