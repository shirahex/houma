class Question
  include Mongoid::Document
  include Mongoid::Timestamps

  # How far from the question people can be to answer it, in kilometres.
  # The interface calls them "Ma rue", "Mon quartier" and "Ma ville".
  REACHES_KM = [ 1, 3, 10 ].freeze

  field :title, type: String
  field :content, type: String
  field :place_name, type: String
  field :location, type: GeoPoint
  field :reach_km, type: Integer, default: 10
  field :answers_count, type: Integer, default: 0
  field :favorites_count, type: Integer, default: 0

  belongs_to :author, class_name: "User"

  index({ location: "2dsphere" })

  # Not stored: it depends on who is looking. NearbyQuestions and QuestionsController fill it.
  attr_accessor :distance_m

  validates :title, presence: true, length: { maximum: 120 }
  validates :content, presence: true, length: { maximum: 2_000 }
  validates :place_name, presence: true, length: { maximum: 60 }
  validates :location, presence: true
  validates :reach_km, inclusion: { in: REACHES_KM }

  def title=(value)
    super(value.to_s.squish)
  end

  def place_name=(value)
    super(value.to_s.squish)
  end

  def content=(value)
    super(value.to_s.strip)
  end
end
