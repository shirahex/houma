require "net/http"

# Asks the optional Python service (folder ai/) which texts have the same meaning.
#
# Every problem gives an empty list. Someone who writes a question must never wait for this
# service, or see an error because of it.
class SimilarityRanker
  OPEN_TIMEOUT_S = 0.3
  READ_TIMEOUT_S = 1.5
  PROBLEMS = [ SystemCallError, SocketError, IOError, Timeout::Error, Net::ProtocolError, JSON::ParserError ].freeze

  def initialize(url: ENV["AI_URL"])
    @url = url.presence
  end

  # The candidates are { id:, text: }. Returns the ids of the similar ones, the closest first.
  def similar_ids(text, candidates)
    return [] if @url.nil? || candidates.empty?

    response = post("/rank", { text:, candidates: })
    return [] unless response.is_a?(Net::HTTPSuccess)

    JSON.parse(response.body).fetch("results").pluck("id")
  rescue *PROBLEMS => error
    Rails.logger.info("No similar questions: #{error.class}")
    []
  end

  private

  def post(path, body)
    uri = URI.join(@url, path)

    Net::HTTP.start(uri.host, uri.port, open_timeout: OPEN_TIMEOUT_S, read_timeout: READ_TIMEOUT_S) do |http|
      http.post(uri.path, body.to_json, "Content-Type" => "application/json")
    end
  end
end
