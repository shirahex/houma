module Api
  module V1
    class FavoritesController < ApplicationController
      before_action :require_sign_in

      def index
        favorites = FavoriteQuestions.new(user: current_user, page: params[:page])
        questions = favorites.questions.each { |question| question.measure_from(position_in_url) }

        render json: {
          questions: QuestionSerializer.list(questions, user: current_user),
          page: favorites.page,
          next_page: favorites.next_page?
        }
      end

      def update
        Favorite.add(user: current_user, question:)
        head :no_content
      end

      def destroy
        Favorite.remove(user: current_user, question:)
        head :no_content
      end

      private

      def question
        Question.find(params[:question_id])
      end
    end
  end
end
