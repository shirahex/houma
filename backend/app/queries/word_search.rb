# Compares a search with the words of the questions, the way people type: half a word ("pharm"),
# without accents ("ecole"), with a mistake ("vetrinaire") or in the other alphabet ("بلومبي").
class WordSearch
  MIN_LETTERS = 3
  # A word of the title says more about a question than a word of its content.
  CONTENT_WEIGHT = 0.7
  # A corrected word, or a word with the same sound, is less sure than a word written the same way.
  GUESSED_WEIGHT = 0.7
  # One mistake in "ecolle", two in "farmacie". "piano" is not a mistake for "pain".
  LETTERS_PER_MISTAKE = 4
  # "écoles" also finds "école": the end of the search can have up to two letters more.
  MAX_ENDING = 2
  ARABIC_VARIANTS = { "ة" => "ه", "ى" => "ي", "ـ" => "" }.freeze

  # The candidates are { id:, title:, content: }.
  def initialize(text, candidates)
    @wanted = words(text)
    @candidates = candidates.map { |candidate| [ candidate[:id], words(candidate[:title]), words(candidate[:content]) ] }
  end

  # For each id, the share of the words of the search that the question contains, from 0 to 1.
  def scores
    matches = @wanted.map { |word| matches(word) }

    @candidates.to_h do |id, title, content|
      found = matches.sum { |match| [ best(match, title), CONTENT_WEIGHT * best(match, content) ].max }
      [ id, matches.empty? ? 0.0 : found.fdiv(matches.size) ]
    end
  end

  private

  # The words of the questions that count as this word of the search, with a weight from 0 to 1.
  # A word that somebody wrote is not a mistake: "cours" must not become "jours".
  def matches(wanted)
    guesses = vocabulary.select { |word| Sound.same?(word, wanted) }.index_with(GUESSED_WEIGHT)
    guesses.merge(same_start(wanted).presence || corrections(wanted))
  end

  # 1 for the same word, less when many letters are missing.
  def same_start(wanted)
    vocabulary.select { |word| word.start_with?(wanted) || ending?(wanted, word) }
              .index_with { |word| (1 + [ word, wanted ].map(&:length).minmax.reduce(:fdiv)) / 2 }
  end

  def ending?(wanted, word)
    word.length > MIN_LETTERS && wanted.start_with?(word) && wanted.length - word.length <= MAX_ENDING
  end

  # The words with a few letters added, missing or changed. Ruby counts them for its own "Did you
  # mean?" messages.
  def corrections(wanted)
    allowed = wanted.length / LETTERS_PER_MISTAKE
    close = vocabulary.select { |word| (word.length - wanted.length).abs <= allowed }
    close.select { |word| DidYouMean::Levenshtein.distance(word, wanted) <= allowed }.index_with(GUESSED_WEIGHT)
  end

  def best(match, words)
    match.values_at(*words).compact.max || 0
  end

  def vocabulary
    @vocabulary ||= @candidates.flat_map { |_, title, content| title + content }.uniq
  end

  # Without capitals, accents, the Arabic article and very short words.
  def words(text)
    text.unicode_normalize(:nfkd).gsub(/\p{Mn}/, "").gsub(/[ةىـ]/, ARABIC_VARIANTS).downcase
        .scan(/[\p{L}\p{N}]+/).map { |word| word.sub(/\Aال(?=...)/, "") }
        .select { |word| word.length >= MIN_LETTERS }.uniq
  end
end
