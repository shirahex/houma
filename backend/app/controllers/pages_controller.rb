# Only in the online version, where Rails also serves the files of Angular: every page of the
# interface is the same file, and Angular reads the address to choose what to show.
class PagesController < ActionController::API
  INDEX = Rails.public_path.join("index.html")

  def show
    response.headers["cache-control"] = "no-cache"
    send_file INDEX, type: "text/html; charset=utf-8", disposition: :inline
  end
end
