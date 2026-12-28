# The version for the internet: Rails gives the API and the files of Angular at one address.
# On a laptop, "docker compose up" uses the Dockerfile of each folder instead.
FROM node:24.24.0-slim AS frontend
WORKDIR /app
COPY frontend/package.json frontend/package-lock.json ./
RUN npm ci --no-audit --no-fund
COPY frontend .
# Rails sends the .gz file to the browsers that accept it.
RUN npm run build && find dist/frontend/browser -name "*.js" -o -name "*.css" -o -name "*.html" -o -name "*.svg" | xargs gzip --keep --best

FROM ruby:3.4.13-slim AS gems
RUN apt-get update && apt-get install --yes --no-install-recommends build-essential libyaml-dev
WORKDIR /app
ENV BUNDLE_WITHOUT=development:test
COPY backend/Gemfile backend/Gemfile.lock ./
RUN bundle install --jobs 4

# Without the compilers, which the app does not need to run
FROM ruby:3.4.13-slim
WORKDIR /app
ENV RAILS_ENV=production BUNDLE_WITHOUT=development:test MALLOC_ARENA_MAX=2
COPY --from=gems /usr/local/bundle /usr/local/bundle
COPY backend .
COPY --from=frontend /app/dist/frontend/browser public
RUN useradd --create-home houma && mkdir -p tmp log && chown houma tmp log
USER houma

EXPOSE 3000
# Without bin/docker-entrypoint, which loads Rails once more: this version must wake up quickly.
CMD ["bundle", "exec", "puma"]
