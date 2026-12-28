# Measures the search with the 40 demo questions and searches whose good answers are known. It uses
# the code of the app, and the real service of the ai/ folder.
class SearchEvaluation
  FILE = Rails.root.join("evaluation/searches.json")
  TOP = 3
  KINDS = {
    "word" => "A word of the question",
    "half" => "Half a word",
    "typo" => "A spelling mistake",
    "phrase" => "A sentence",
    "other" => "A word in another language",
    "latin" => "Darija in Latin letters",
    "meaning" => "The first test, mostly other languages",
    "none" => "No answer exists, and the page says so"
  }.freeze

  # Remembers the scores of the service, to try many settings without asking it again.
  class Memory
    def initialize(ranker)
      @ranker = ranker
      @scores = {}
    end

    def search_scores(text, candidates)
      @scores[text] ||= @ranker.search_scores(text, candidates) || raise("The service of the ai/ folder does not answer.")
    end
  end

  def initialize(ranker: SimilarityRanker.new)
    data = JSON.parse(FILE.read)
    @candidates = data["questions"].map { |question| question.slice("id", "title", "content").symbolize_keys }
    @choice = data["choice"]
    @measure = data["measure"]
    @service = Memory.new(ranker)
    @no_service = SimilarityRanker.new(url: nil)
  end

  # Only looks at the first group of searches.
  def try_settings
    puts "The lowest score of the meaning, tried on the #{@choice.size} searches of the choice"
    [ 0.50, 0.52, 0.54, 0.56, 0.58, 0.60, 0.62, 0.64, 0.66 ].each do |min_meaning|
      puts format("  %.2f  precision %.2f  recall %.2f  F1 %.2f", min_meaning, *quality(@choice, @service, min_meaning:).values)
    end
  end

  def report
    puts "\nSettings of the app, on the #{@measure.size} searches kept for the measure"
    puts format("%-42s%-20s%s", "", "Words and meaning", "Words only")
    @measure.group_by { |search| search["kind"] }.each do |kind, searches|
      puts format("%-42s%-20s%s", KINDS.fetch(kind), *each_way { |ranker| "#{successes(searches, ranker)} of #{searches.size}" })
    end
    found = @measure.reject { |search| search["kind"] == "none" }
    puts format("%-42s%-20s%s", "All with an answer", *each_way { |ranker| "#{successes(found, ranker)} of #{found.size}" })
    %i[precision recall].each do |name|
      puts format("%-42s%-20.2f%.2f", "#{name.capitalize} of the sure results", *each_way { |ranker| quality(@measure, ranker)[name] })
    end
  end

  # The searches that do not work, to understand why.
  def failures(group = @choice)
    group.reject { |search| success?(search, @service) }.each do |search|
      puts "  #{search["kind"]}: #{search["text"]}. Shown: #{ranking(search, @service).then { |ranking| "#{ranking.ids.first(TOP).join(", ")}#{" (not sure)" unless ranking.sure?}" }}. Good: #{search["relevant"].join(", ")}"
    end
  end

  private

  def each_way
    [ @service, @no_service ].map { |ranker| yield ranker }
  end

  def ranking(search, ranker, **settings)
    SearchRanking.new(search["text"], @candidates, ranker:, **settings)
  end

  def successes(searches, ranker)
    searches.count { |search| success?(search, ranker) }
  end

  # A good question in the first three. Without a good question, no result can be sure.
  def success?(search, ranker)
    ranking = ranking(search, ranker)
    search["relevant"].empty? ? !ranking.sure? : ranking.ids.first(TOP).intersect?(search["relevant"])
  end

  # Of the sure results only. Precision: the good ones among those shown. Recall: the good ones found.
  def quality(searches, ranker, **settings)
    shown = searches.map { |search| ranking(search, ranker, **settings) }.map { |ranking| ranking.sure? ? ranking.ids : [] }
    good = searches.zip(shown).sum { |search, ids| (ids & search["relevant"]).size }.to_f
    precision = good / [ shown.sum(&:size), 1 ].max
    recall = good / searches.sum { |search| search["relevant"].size }
    { precision:, recall:, f1: good.zero? ? 0 : 2 * precision * recall / (precision + recall) }
  end
end
