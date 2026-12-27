module Api
  module V1
    class AnswersController < ApplicationController
      before_action :require_sign_in, only: :create

      def index
        thread = QuestionAnswers.new(question:, page: params[:page])

        render json: {
          answers: thread.answers.map { |answer| AnswerSerializer.new(answer) },
          page: thread.page,
          next_page: thread.next_page?
        }
      end

      def create
        return render_location_required unless position_in_body

        distance_m = position_in_body.distance_to(question.location)
        return render_too_far unless AnswerPolicy.new(question, distance_m:).allowed?

        answer = Answer.create!(**params.permit(:content), question:, author: current_user, distance_m:)
        render json: AnswerSerializer.new(answer), status: :created
      end

      private

      def question
        @question ||= Question.find(params[:question_id])
      end

      def render_too_far
        render_error(:too_far, "Only people within #{question.reach_km} km can answer this question.",
                     status: :forbidden)
      end
    end
  end
end
