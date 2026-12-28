module Api
  module V1
    class SimilarQuestionsController < ApplicationController
      def index
        return render_location_required unless position_in_url

        similar = SimilarQuestions.new(title: params[:title], center: position_in_url)
        render json: { questions: QuestionSerializer.list(similar.questions, user: current_user) }
      end
    end
  end
end
