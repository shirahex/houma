module QuestionHelpers
  # The point from which the specs measure: Place des Nations Unies, Casablanca.
  CENTER = GeoPoint.new(latitude: 33.595, longitude: -7.61866)
  METRES_PER_DEGREE = 2 * Math::PI * GeoPoint::EARTH_RADIUS_M / 360

  # Moving north changes only the latitude, so the distance can be checked by hand.
  def north_of_center(metres)
    GeoPoint.new(latitude: CENTER.latitude + metres / METRES_PER_DEGREE, longitude: CENTER.longitude)
  end

  def build_question(**attributes)
    Question.new(
      title: "Une pharmacie ouverte la nuit ?",
      content: "Je viens d'arriver dans le quartier.",
      place_name: "Centre-ville",
      location: CENTER,
      author: attributes.delete(:author) || User.first || User.create!(email: "author@example.com", password: "a long password"),
      **attributes
    )
  end

  def create_question(**attributes)
    build_question(**attributes).tap(&:save!)
  end
end
