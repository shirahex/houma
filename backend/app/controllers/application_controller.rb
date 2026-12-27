class ApplicationController < ActionController::API
  include ErrorResponses
  include Authentication
  include Positions

  # Rails can copy the JSON body under a key named after the controller. This API does not use it.
  wrap_parameters false

  before_action :require_json, if: -> { request.post? }

  private

  # An HTML form on another site can send a POST, but not with this content type.
  # PUT and DELETE need no check: a browser never sends them to another site without its permission.
  def require_json
    return if request.media_type == "application/json"

    render_error(:json_required, "Send the request body as application/json.", status: :unsupported_media_type)
  end
end
