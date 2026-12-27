# One page of the questions a user likes, the last like first.
class FavoriteQuestions
  include Paginated

  def initialize(user:, page: nil)
    @user = user
    self.page = page
  end

  def questions
    Question.in_order(rows_of_page)
  end

  private

  def rows
    @rows ||= Favorite.where(user_id: @user.id)
                      .order_by(created_at: :desc, id: :desc)
                      .skip(offset).limit(PAGE_SIZE + 1)
                      .pluck(:question_id)
  end
end
