class User
  include Mongoid::Document
  include Mongoid::Timestamps
  include ActiveModel::SecurePassword

  field :email, type: String
  field :password_digest, type: String
  field :display_name, type: String

  # Two sign-ups at the same moment could both pass a validation in Ruby.
  # Only a unique index in MongoDB guarantees one account per email.
  index({ email: 1 }, { unique: true })

  has_secure_password

  validates :email, presence: true
  validates :email, format: { with: URI::MailTo::EMAIL_REGEXP }, allow_blank: true
  validates :password, length: { minimum: 8 }, allow_blank: true
  validates :display_name, length: { maximum: 40 }

  def self.normalize_email(email)
    email.to_s.strip.downcase
  end

  def self.find_by_email(email)
    where(email: normalize_email(email)).first
  end

  def email=(value)
    super(self.class.normalize_email(value))
  end

  def display_name=(value)
    super(value.to_s.squish.presence)
  end
end
