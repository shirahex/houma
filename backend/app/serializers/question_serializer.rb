class QuestionSerializer
  # A list of questions as the current user sees them. The likes are read in one request.
  def self.list(questions, user:)
    favorite_ids = Favorite.question_ids(user:, among: questions)

    questions.map { |question| new(question, favorite: favorite_ids.include?(question.id)) }
  end

  def initialize(question, favorite:)
    @question = question
    @favorite = favorite
  end

  def as_json(*)
    {
      id: @question.id.to_s,
      title: @question.title,
      content: @question.content,
      place_name: @question.place_name,
      location: { lat: @question.location.latitude, lng: @question.location.longitude },
      reach_km: @question.reach_km,
      distance_m: @question.distance_m&.round,
      within_reach: within_reach,
      answers_count: @question.answers_count,
      favorites_count: @question.favorites_count,
      favorite: @favorite,
      author: AuthorSerializer.new(@question.author),
      created_at: @question.created_at.iso8601
    }
  end

  private

  # Unknown, so nil, when the request has no position.
  def within_reach
    AnswerPolicy.new(@question, distance_m: @question.distance_m).allowed? if @question.distance_m
  end
end
