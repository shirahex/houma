# Listens to the real commands sent to MongoDB, to count the reads of one collection.
class MongoRequests
  def self.count_reads(collection)
    counter = new(collection)
    client = Mongoid.default_client
    client.subscribe(Mongo::Monitoring::COMMAND, counter)
    yield
    counter.count
  ensure
    client.unsubscribe(Mongo::Monitoring::COMMAND, counter)
  end

  attr_reader :count

  def initialize(collection)
    @collection = collection
    @count = 0
  end

  def started(event)
    @count += 1 if event.command["find"] == @collection
  end

  def succeeded(_event) = nil

  def failed(_event) = nil
end
