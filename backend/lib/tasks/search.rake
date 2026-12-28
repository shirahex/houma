namespace :search do
  desc "Choose the settings of the search, then measure it. Needs the service of the ai/ folder."
  task evaluate: :environment do
    require Rails.root.join("lib/search_evaluation")

    evaluation = SearchEvaluation.new
    evaluation.try_settings
    evaluation.report
  end
end
