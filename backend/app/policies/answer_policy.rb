# Only people close to a question can answer it. Its author chooses how close.
class AnswerPolicy
  def initialize(question, distance_m:)
    @question = question
    @distance_m = distance_m
  end

  def allowed?
    @distance_m <= @question.reach_km * 1_000
  end
end
