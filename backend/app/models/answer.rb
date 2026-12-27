class Answer
  include Mongoid::Document
  include Mongoid::Timestamps

  field :content, type: String

  # How far the person was from the question. Their position itself is never stored.
  field :distance_m, type: Integer

  # counter_cache adds 1 to question.answers_count with an atomic $inc.
  belongs_to :question, counter_cache: true
  belongs_to :author, class_name: "User"

  index({ question_id: 1, created_at: 1 })

  validates :content, presence: true, length: { maximum: 2_000 }

  def content=(value)
    super(value.to_s.strip)
  end

  # Rounded to 100 m: several exact distances would be enough to find where someone lives.
  def distance_m=(metres)
    super(metres.round(-2))
  end
end
