# One document per like. A list inside the user would grow without limit.
#
# Each method is one atomic write in MongoDB, and its result says if something really changed.
# So the counter stays right when the same like arrives twice, even at the same moment.
class Favorite
  include Mongoid::Document

  field :created_at, type: Time

  belongs_to :user
  belongs_to :question

  index({ user_id: 1, question_id: 1 }, { unique: true })
  index({ user_id: 1, created_at: -1 })

  def self.add(user:, question:)
    result = collection.update_one(
      { user_id: user.id, question_id: question.id },
      { "$setOnInsert" => { created_at: Time.now.utc } },
      upsert: true
    )
    question.inc(favorites_count: 1) if result.upserted_id
  end

  def self.remove(user:, question:)
    removed = where(user_id: user.id, question_id: question.id).delete_all
    question.inc(favorites_count: -1) if removed.positive?
  end

  # The ids of the given questions that this user likes. A visitor likes nothing.
  def self.question_ids(user:, among:)
    return [] unless user

    where(user_id: user.id).in(question_id: among.map(&:id)).pluck(:question_id)
  end
end
