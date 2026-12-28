# These parameters never appear in the logs. A part of the name is enough: passw also hides password.
Rails.application.config.filter_parameters += [
  :passw, :email, :secret, :token, :_key, :crypt, :salt, :certificate, :otp, :ssn, :cvv, :cvc,
  # The position of a person: the app promises not to keep it.
  /\Alat\z/, /\Alng\z/,
  # What a person searches
  /\Atext\z/
]
