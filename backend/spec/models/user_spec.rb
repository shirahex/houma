require "rails_helper"

RSpec.describe User do
  def build_user(**attributes)
    described_class.new(email: "amine@example.com", password: "a long password", **attributes)
  end

  it "is valid with an email and a password" do
    expect(build_user).to be_valid
  end

  it "stores the email without spaces and in lowercase" do
    expect(build_user(email: "  Amine@Example.COM ").email).to eq("amine@example.com")
  end

  it "never stores the password itself" do
    user = build_user
    user.save!

    stored = described_class.collection.find(_id: user.id).first
    expect(stored.keys).not_to include("password")
    expect(stored["password_digest"]).to start_with("$2a$")
  end

  it "accepts a missing display name" do
    expect(build_user(display_name: "   ").display_name).to be_nil
  end

  it "refuses an email without a domain" do
    expect(build_user(email: "amine")).not_to be_valid
  end

  it "refuses a password shorter than 8 characters" do
    expect(build_user(password: "1234567")).not_to be_valid
    expect(build_user(password: "12345678")).to be_valid
  end

  it "keeps one account per email, even when the validations are skipped" do
    build_user.save!

    expect { build_user.save!(validate: false) }.to raise_error(Mongo::Error::OperationFailure, /E11000/)
  end
end
