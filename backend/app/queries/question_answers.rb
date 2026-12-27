# One page of the answers to a question, the oldest first, like a conversation.
class QuestionAnswers
  include Paginated

  def initialize(question:, page: nil)
    @question = question
    self.page = page
  end

  def answers
    rows_of_page
  end

  private

  def rows
    @rows ||= Answer.includes(:author)
                    .where(question_id: @question.id)
                    .order_by(created_at: :asc, id: :asc)
                    .skip(offset).limit(PAGE_SIZE + 1)
                    .to_a
  end
end
