module Api
  module V1
    class SearchesController < ApplicationController
      # A search by meaning uses the processor much more than the other routes.
      rate_limit to: 30, within: 1.minute

      def show
        return render_location_required unless position_in_url

        search = QuestionSearch.new(text: params[:text], center: position_in_url)
        render json: {
          questions: QuestionSerializer.list(search.questions, user: current_user),
          by_meaning: search.by_meaning?,
          sure: search.sure?
        }
      end
    end
  end
end
