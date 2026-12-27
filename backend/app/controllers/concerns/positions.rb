# Reads a position sent by the browser. Both methods return nil when it is missing or impossible.
module Positions
  private

  # ?lat=33.59&lng=-7.63
  def position_in_url
    GeoPoint.parse(params[:lat], params[:lng])
  end

  # { "location": { "lat": 33.59, "lng": -7.63 } }
  def position_in_body
    location = params.permit(location: [ :lat, :lng ])[:location]
    GeoPoint.parse(location[:lat], location[:lng]) if location
  end

  def render_location_required
    render_error(:location_required, "Give a valid lat and lng.", status: :unprocessable_content)
  end
end
