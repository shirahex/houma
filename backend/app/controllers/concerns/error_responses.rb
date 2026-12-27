# Every error of the API has the same JSON shape:
#
#   { "error": { "code": "...", "message": "...", "fields": { "email": [{ "code": "...", "message": "..." }] } } }
#
# The interface translates the codes. The messages are for developers.
module ErrorResponses
  extend ActiveSupport::Concern

  included do
    rescue_from Mongoid::Errors::Validations do |error|
      render_error(:validation_failed, "Some fields are not valid.",
                   status: :unprocessable_content, fields: fields_with_errors(error.document))
    end

    rescue_from Mongoid::Errors::DocumentNotFound do
      render_error(:not_found, "This resource does not exist.", status: :not_found)
    end

    rescue_from ActionDispatch::Http::Parameters::ParseError do
      render_error(:malformed_json, "The request body is not valid JSON.", status: :bad_request)
    end

    rescue_from ActionController::TooManyRequests do
      render_error(:too_many_requests, "Too many attempts. Try again later.", status: :too_many_requests)
    end

    rescue_from Mongo::Error::NoServerAvailable do
      render_error(:service_unavailable, "The database does not answer.", status: :service_unavailable)
    end
  end

  private

  def render_error(code, message, status:, fields: {})
    render json: { error: { code:, message:, fields: } }, status:
  end

  def fields_with_errors(document)
    document.errors.group_by_attribute.transform_values do |errors|
      errors.map { |error| { code: error.type, message: error.message } }
    end
  end
end
