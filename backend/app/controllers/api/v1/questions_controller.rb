module Api
  module V1
    class QuestionsController < ApplicationController
      before_action :require_sign_in, only: :create

      def index
        return render_location_required unless position_in_url

        nearby = NearbyQuestions.new(center: position_in_url, radius_km: params[:radius_km], page: params[:page])
        render json: {
          questions: QuestionSerializer.list(nearby.questions, user: current_user),
          page: nearby.page,
          next_page: nearby.next_page?
        }
      end

      def show
        question = Question.find(params[:id])
        question.measure_from(position_in_url)

        render json: QuestionSerializer.list([ question ], user: current_user).first
      end

      def create
        question = Question.create!(question_params)

        render json: QuestionSerializer.new(question, favorite: false), status: :created
      end

      private

      def question_params
        params.permit(:title, :content, :place_name, :reach_km)
              .merge(location: position_in_body, author: current_user)
      end
    end
  end
end
