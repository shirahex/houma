class QuestionSerializer
  def initialize(question)
    @question = question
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
      answers_count: @question.answers_count,
      favorites_count: @question.favorites_count,
      author: AuthorSerializer.new(@question.author),
      created_at: @question.created_at.iso8601
    }
  end
end
