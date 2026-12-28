# Loads the people, the questions and the answers of db/demo_data.yml.
#
# What already exists is left alone. So the app can load the demo at every start: nothing is
# repeated, and a like removed by the reviewer does not come back.
class DemoData
  FILE = Rails.root.join("db/demo_data.yml")

  def initialize
    @data = YAML.load_file(FILE, symbolize_names: true)
  end

  def load
    @data[:questions].each { |row| add_question(**row) }
  end

  private

  def add_question(title:, content:, by:, place:, at:, reach_km:, days_ago:, liked_by:, answers:)
    author = user(by)
    return if Question.where(title:, author:).exists?

    question = Question.create!(title:, content:, author:, reach_km:, place_name: place,
                                location: point(at), created_at: days_ago.days.ago)
    answers.each.with_index(1) { |row, rank| add_answer(question, rank, **row) }
    liked_by.each { |name| Favorite.add(user: user(name), question:) }
  end

  # The demo follows the same rule as the API: only people close to the question answer.
  def add_answer(question, rank, by:, content:)
    distance_m = question.location.distance_to(point(person(by)[:at]))
    raise "#{by} is too far from: #{question.title}" unless AnswerPolicy.new(question, distance_m:).allowed?

    Answer.create!(question:, content:, author: user(by), distance_m:,
                   created_at: question.created_at + rank * 2.hours)
  end

  def user(name)
    @users ||= {}
    @users[name.to_sym] ||= find_or_create_user(**person(name).slice(:email, :name, :password))
  end

  # Only the two demo accounts have a known password.
  def find_or_create_user(email:, name: nil, password: SecureRandom.hex)
    User.find_by_email(email) || User.create!(email:, display_name: name, password:)
  end

  def person(name)
    @data[:people].fetch(name.to_sym)
  end

  def point((latitude, longitude))
    GeoPoint.new(latitude:, longitude:)
  end
end
