require_relative "demo_data"

# Prepares an empty database: the indexes and the demo. Only for the online version, which can start
# many times a day, or several times at once. On a laptop, bin/docker-entrypoint does it.
class FirstStart
  ALREADY_DONE = 11_000

  # MongoDB accepts a given _id only once, so a single server does the work.
  def self.run
    starts = Mongoid.default_client[:first_starts]
    starts.insert_one(_id: "done")
    begin
      Mongoid::Tasks::Database.create_indexes
      DemoData.new.load
    rescue StandardError
      starts.delete_one(_id: "done")
      raise
    end
  rescue Mongo::Error::OperationFailure => error
    raise unless error.code == ALREADY_DONE
  end
end
