module Api
  module V1
    class MyQuestionsController < ApplicationController
      before_action :require_sign_in

      def index
        mine = AuthorQuestions.new(author: current_user, page: params[:page])
        questions = mine.questions.each { |question| question.measure_from(position_in_url) }

        render json: {
          questions: QuestionSerializer.list(questions, user: current_user),
          page: mine.page,
          next_page: mine.next_page?
        }
      end
    end
  end
end
