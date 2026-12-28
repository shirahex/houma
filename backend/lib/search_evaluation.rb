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
    "none" => "No answer exists: shows nothing"
  }.freeze

  # Gives the scores of the service again, to try many settings without asking it again.
  Memory = Data.define(:scores) do
    def search_scores(text, _) = scores.fetch(text)
  end

  def initialize(ranker: SimilarityRanker.new)
    data = JSON.parse(FILE.read)
    @candidates = data["questions"].map { |question| question.slice("id", "title", "content").symbolize_keys }
    @choice = data["choice"]
    @measure = data["measure"]
    @service = Memory.new(scores: (@choice + @measure).to_h do |search|
      [ search["text"], ranker.search_scores(search["text"], @candidates) || raise("Start the service first: docker compose --profile ai up") ]
    end)
    @no_service = Memory.new(scores: Hash.new({}))
  end

  # Only looks at the first group of searches.
  def try_settings
    puts "Settings tried on the #{@choice.size} searches of the choice, the 10 best"
    results = [ 0.4, 0.5, 0.6 ].product((30..80).map { |step| step / 100.0 }).map do |min_words, min_meaning|
      [ quality(@choice, @service, min_words:, min_meaning:), min_words, min_meaning ]
    end
    results.max_by(10) { |quality, *| quality[:f1] }.each do |quality, min_words, min_meaning|
      puts format("  words %.2f  meaning %.2f  precision %.2f  recall %.2f  F1 %.2f", min_words, min_meaning, *quality.values)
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
      puts format("%-42s%-20.2f%.2f", name.capitalize, *each_way { |ranker| quality(@measure, ranker)[name] })
    end
  end

  # The searches that do not work, to understand why.
  def failures(group = @choice)
    group.reject { |search| success?(search, @service) }.each do |search|
      puts "  #{search["kind"]}: #{search["text"]}. Shown: #{results(search, @service).first(TOP).join(", ").presence || "nothing"}. Good: #{search["relevant"].join(", ")}"
    end
  end

  private

  def each_way
    [ @service, @no_service ].map { |ranker| yield ranker }
  end

  def results(search, ranker, **settings)
    SearchRanking.new(search["text"], @candidates, ranker:, **settings).ids
  end

  def successes(searches, ranker)
    searches.count { |search| success?(search, ranker) }
  end

  # A good question in the first three, or nothing when there is no good question.
  def success?(search, ranker)
    shown = results(search, ranker)
    search["relevant"].empty? ? shown.empty? : shown.first(TOP).intersect?(search["relevant"])
  end

  # Precision: the good ones among the results shown. Recall: the good ones found.
  def quality(searches, ranker, **settings)
    shown = searches.map { |search| results(search, ranker, **settings) }
    good = searches.zip(shown).sum { |search, ids| (ids & search["relevant"]).size }.to_f
    precision = good / [ shown.sum(&:size), 1 ].max
    recall = good / searches.sum { |search| search["relevant"].size }
    { precision:, recall:, f1: good.zero? ? 0 : 2 * precision * recall / (precision + recall) }
  end
end
