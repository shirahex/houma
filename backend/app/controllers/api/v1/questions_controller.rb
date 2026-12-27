module Api
  module V1
    class QuestionsController < ApplicationController
      before_action :require_sign_in, only: :create

      def index
        center = GeoPoint.parse(params[:lat], params[:lng])
        return render_location_required unless center

        nearby = NearbyQuestions.new(center:, radius_km: params[:radius_km], page: params[:page])
        render json: {
          questions: nearby.questions.map { |question| QuestionSerializer.new(question) },
          page: nearby.page,
          next_page: nearby.next_page?
        }
      end

      def show
        question = Question.find(params[:id])
        viewer = GeoPoint.parse(params[:lat], params[:lng])
        question.distance_m = viewer.distance_to(question.location) if viewer

        render json: QuestionSerializer.new(question)
      end

      def create
        question = Question.create!(question_params)

        render json: QuestionSerializer.new(question), status: :created
      end

      private

      def question_params
        fields = params.permit(:title, :content, :place_name, :reach_km, location: [ :lat, :lng ])
        location = GeoPoint.parse(fields.dig(:location, :lat), fields.dig(:location, :lng))

        fields.merge(location:, author: current_user)
      end

      def render_location_required
        render_error(:location_required, "Give a valid lat and lng to sort the questions by distance.",
                     status: :unprocessable_content)
      end
    end
  end
end
