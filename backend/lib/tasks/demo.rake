namespace :demo do
  desc "Load the demo questions and accounts. Loading them again changes nothing."
  task load: :environment do
    require Rails.root.join("lib/demo_data")

    DemoData.new.load
    puts "Demo: #{Question.count} questions, #{Answer.count} answers."
  end
end
