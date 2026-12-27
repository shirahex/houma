# Shared by the queries that return one page. The class gives `rows`: the rows of the page and
# one more, to know if there is a next page without counting everything.
module Paginated
  PAGE_SIZE = 20

  attr_reader :page

  def next_page?
    rows.size > PAGE_SIZE
  end

  private

  def page=(number)
    @page = number.to_i.clamp(1, 1_000)
  end

  def offset
    (page - 1) * PAGE_SIZE
  end

  def rows_of_page
    rows.first(PAGE_SIZE)
  end
end
