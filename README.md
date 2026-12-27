# Houma

Ask a question about a place, and get answers from people who are close to it.

## Start

You need Docker with Docker Compose. Nothing else has to be installed.

```
docker compose up --build
```

Open http://localhost:4200 when the three services are ready.

If port 4200 is busy, copy `.env.example` to `.env` and change `WEB_PORT`.

## Tests

With the app running:

```
docker compose exec backend bundle exec rspec
docker compose exec backend bin/rubocop
docker compose exec frontend npm test -- --watch=false
docker compose exec frontend npm run lint
```
