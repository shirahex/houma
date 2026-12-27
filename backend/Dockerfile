FROM ruby:3.4.13-slim

RUN apt-get update \
  && apt-get install --yes --no-install-recommends build-essential libyaml-dev \
  && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Installed before the code is copied, so a code change does not reinstall the gems.
COPY Gemfile Gemfile.lock ./
RUN bundle install --jobs 4

COPY . .

EXPOSE 3000
ENTRYPOINT ["bin/docker-entrypoint"]
CMD ["bin/rails", "server", "--binding", "0.0.0.0"]
