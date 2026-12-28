# Houma

Ask a question about a place, and get answers from people who are close to it.

## Start

You need Docker with Docker Compose. Nothing else has to be installed.

```
docker compose up --build
```

Open http://localhost:4200 when the three services are ready.

If port 4200 is busy, copy `.env.example` to `.env` and change `WEB_PORT`.

After an update that changes `package.json`, start with `docker compose up --build --renew-anon-volumes`, so the container uses the new packages.

### Development server

This command starts Angular with its development server and Rails in development mode, so a change in the code is visible at once. In production, Angular would be built to static files, and a web server such as Nginx would serve them and forward `/api` to Rails over HTTPS. Rails would run with `RAILS_ENV=production` and a `SECRET_KEY_BASE` given by the host.

The API is described in [docs/api.md](docs/api.md).

## Tests

With the app running:

```
docker compose exec backend bundle exec rspec
docker compose exec backend bin/rubocop
docker compose exec frontend npm test -- --watch=false
docker compose exec frontend npm run lint
```
