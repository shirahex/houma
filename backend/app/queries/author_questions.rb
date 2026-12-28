# One page of the questions a user asked, the newest first.
class AuthorQuestions
  include Paginated

  def initialize(author:, page: nil)
    @author = author
    self.page = page
  end

  def questions
    rows_of_page
  end

  private

  def rows
    @rows ||= Question.includes(:author)
                      .where(author_id: @author.id)
                      .order_by(created_at: :desc, id: :desc)
                      .skip(offset).limit(PAGE_SIZE + 1)
                      .to_a
  end
end
