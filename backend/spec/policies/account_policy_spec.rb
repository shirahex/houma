require "rails_helper"

RSpec.describe AccountPolicy do
  it "knows every account of the demo that has a public password" do
    people = YAML.load_file(Rails.root.join("db/demo_data.yml"))["people"].values

    expect(described_class::DEMO_EMAILS).to match_array(people.select { it["password"] }.pluck("email"))
  end

  it "lets a demo account change on a laptop" do
    expect(described_class.new(User.new(email: "amine@houma.example"))).to be_change_allowed
  end
end
