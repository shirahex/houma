require "rails_helper"

RSpec.describe SimilarityRanker do
  let(:candidates) { [ { id: "a", text: "Une pharmacie ?" }, { id: "b", text: "Un plombier ?" } ] }

  # A real server that gives one answer, so the timeouts and the errors are real too.
  def with_service(status: "200 OK", body: "", delay: 0)
    server = TCPServer.new("127.0.0.1", 0)
    thread = Thread.new do
      client = server.accept
      client.readpartial(4_096)
      sleep delay
      client.write("HTTP/1.1 #{status}\r\nContent-Length: #{body.bytesize}\r\nConnection: close\r\n\r\n#{body}")
      client.close
    end
    yield described_class.new(url: "http://127.0.0.1:#{server.addr[1]}")
  ensure
    thread.kill
    server.close
  end

  it "returns the ids in the order of the service" do
    with_service(body: { results: [ { id: "b", score: 0.9 }, { id: "a", score: 0.7 } ] }.to_json) do |ranker|
      expect(ranker.similar_ids("Un plombier", candidates)).to eq(%w[b a])
    end
  end

  it "returns nothing when the service fails, sends something else, or is too slow" do
    stub_const("#{described_class}::READ_TIMEOUT_S", 0.1)

    [ { status: "500 Error" }, { body: "<html>" }, { delay: 1 } ].each do |problem|
      with_service(**problem) { |ranker| expect(ranker.similar_ids("Un plombier", candidates)).to eq([]) }
    end
  end

  it "returns nothing when the service is not started, or has no address" do
    [ "http://127.0.0.1:1", "http://unknown.invalid", nil, "" ].each do |url|
      expect(described_class.new(url:).similar_ids("Un plombier", candidates)).to eq([])
    end
  end

  it "returns the score of each question for a search" do
    with_service(body: { results: [ { id: "b", score: 0.9 }, { id: "a", score: 0.2 } ] }.to_json) do |ranker|
      expect(ranker.search_scores("plombier", candidates)).to eq("b" => 0.9, "a" => 0.2)
    end
  end

  it "returns nil for a search when the service does not answer" do
    with_service(status: "500 Error") { |ranker| expect(ranker.search_scores("piano", candidates)).to be_nil }
    expect(described_class.new(url: nil).search_scores("piano", candidates)).to be_nil
  end
end
