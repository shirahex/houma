# The search used when the service of the ai/ folder is off: the questions that contain the words.
# The same rule is the baseline in ai/evaluation/word_search.py.
class WordSearch
  MIN_LETTERS = 3
  MIN_SHARE = 0.5

  def initialize(text)
    @wanted = words(text)
  end

  # The candidates are { id:, text: }. Those with the most words come first. Between two with as
  # many words, the order does not change: the closest place stays first.
  def ids(candidates)
    return [] if @wanted.empty?

    candidates.map { |candidate| [ candidate[:id], share(candidate[:text]) ] }
              .select { |_, share| share >= MIN_SHARE }
              .each_with_index.sort_by { |(_, share), index| [ -share, index ] }
              .map { |(id, _), _| id }
  end

  private

  def share(text)
    (@wanted & words(text)).size.fdiv(@wanted.size)
  end

  # Without capitals, accents and very short words.
  def words(text)
    text.unicode_normalize(:nfkd).gsub(/\p{Mn}/, "").downcase
        .scan(/[\p{L}\p{N}]+/).select { |word| word.length >= MIN_LETTERS }.uniq
  end
end
