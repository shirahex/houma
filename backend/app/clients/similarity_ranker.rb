require "net/http"

# Asks the optional Python service (folder ai/) to compare texts by meaning.
#
# A problem never becomes an error of the API: the service can be off, or slow. Someone who writes
# a question then sees no suggestion, and a search uses the words instead of the meaning.
class SimilarityRanker
  OPEN_TIMEOUT_S = 0.3
  READ_TIMEOUT_S = 1.5
  # A search is worth a short wait, when the service meets many questions for the first time.
  SEARCH_TIMEOUT_S = 5
  PROBLEMS = [ SystemCallError, SocketError, IOError, Timeout::Error, Net::ProtocolError, JSON::ParserError ].freeze

  def initialize(url: ENV["AI_URL"])
    @url = url.presence
  end

  # The candidates are { id:, text: }. Returns the ids of the similar ones, the closest first.
  def similar_ids(text, candidates)
    results("/rank", text, candidates, timeout: READ_TIMEOUT_S)&.pluck("id") || []
  end

  # How close each { id:, title:, content: } is to a search of a few words, by id. Returns nil when
  # the service does not answer.
  def search_scores(text, candidates)
    results("/search", text, candidates, timeout: SEARCH_TIMEOUT_S)&.to_h { |result| result.values_at("id", "score") }
  end

  private

  def results(path, text, candidates, timeout:)
    return if @url.nil?
    return [] if candidates.empty?

    response = post(path, { text:, candidates: }, timeout:)
    JSON.parse(response.body).fetch("results") if response.is_a?(Net::HTTPSuccess)
  rescue *PROBLEMS => error
    Rails.logger.info("No comparison by meaning: #{error.class}")
    nil
  end

  def post(path, body, timeout:)
    uri = URI.join(@url, path)

    Net::HTTP.start(uri.host, uri.port, open_timeout: OPEN_TIMEOUT_S, read_timeout: timeout) do |http|
      http.post(uri.path, body.to_json, "Content-Type" => "application/json")
    end
  end
end
