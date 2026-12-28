# Houma

Ask a question about a place, and get answers from people who are close to it. *Houma* (حومة) means neighbourhood in Darija.

![The first page: a street where each house has a real question, at its real distance](docs/screenshots/home.png)

## Start

You need Docker with Docker Compose. Nothing else has to be installed.

```
git clone https://github.com/shirahex/houma.git
cd houma
docker compose up --build
```

Open http://localhost:4200 when the three services are ready. The first start downloads the images and the packages, so it takes a few minutes.

The app starts with 40 invented questions in Casablanca and Rabat, and two demo accounts:

| Email | Password | Who |
|---|---|---|
| `amine@houma.example` | `houma-demo` | Has just arrived, asks questions, has favorites |
| `salma@houma.example` | `houma-demo` | Lives in Gauthier, answers |

If you are not in Casablanca, choose a district on the first screen. The map needs an internet connection for its background.

- Port 4200 is busy: copy `.env.example` to `.env` and change `WEB_PORT`.
- After an update that changes `package.json`: `docker compose up --build --renew-anon-volumes`.
- Start again from zero: `docker compose down --volumes`. This deletes the data.

## Features

| # | Feature of the brief | Where |
|---|---|---|
| 1, 2 | Sign up and sign in with email and password | "Se connecter" |
| 3 | Post a question with a title, a content and a location | "Poser une question" |
| 4 | Answer a question | Page of a question, if you are close enough |
| 5 | List the questions sorted by distance | "Questions" |
| 6 | Like a question, which adds it to my favorites | The heart |
| 7, 8 | List my favorites, remove one | "Mes favoris", with undo |
| 9 | Show the questions on a map | "Questions", then "Carte" on a phone |

Everything is done. These were added:

- **A first page** that explains the idea with real data: the five nearest questions live in the five houses of a street, and a ruler shows who can answer.
- **"Mes questions"**, to come back to what I asked and read the answers.
- **A profile page:** day or night, language, usual reach of my questions, my place, my name and my password.
- **The pages of a real site:** about, frequent questions, contact, privacy, terms and legal notice. They describe what the code really does.
- **[Search by meaning](#search-by-meaning)**: "صيدلية" finds a question written in French.
- **[Similar questions](#similar-questions)** while someone writes a title.

The map uses OpenStreetMap and not Google Maps, see [Decisions](#decisions).

The interface is in French and in English, by day and by night. The texts of the users can be in any language, in both directions of writing.

![By night, only the windows of the people who ask stay lit](docs/screenshots/home-night.png)

![The questions around Gauthier, in a list sorted by distance and on the map](docs/screenshots/around-me.png)

| First page | List | Map | Question |
|---|---|---|---|
| ![First page on a phone](docs/screenshots/phone-home.png) | ![List on a phone](docs/screenshots/phone-list.png) | ![Map on a phone](docs/screenshots/phone-map.png) | ![Question on a phone, with the reach circle](docs/screenshots/phone-question.png) |

## Architecture

```mermaid
flowchart LR
  B[Browser] -->|localhost:4200| A[Angular dev server]
  A -->|/api| R[Rails API]
  R --> M[(MongoDB)]
  R -.->|optional| P[Python service]
  B -.->|map images| O[OpenStreetMap]
```

The browser sees one address only, so the session cookie works without CORS.

```
backend/
  app/controllers/   read the request, choose the status
  app/models/        fields, indexes, validations, GeoPoint
  app/queries/       lists read from MongoDB, page by page
  app/policies/      who can answer
  app/serializers/   the JSON of the API
  db/demo_data.yml   the demo questions
frontend/src/app/
  core/              session, API client, current place, no HTML
  features/          one folder per page
  shared/            components used by several pages, texts in two languages, map
ai/                  optional service that compares texts by meaning, and its evaluation
e2e/                 one journey in a real browser
docs/api.md          the API in detail
```

### The optional AI service

Two features compare texts by meaning. They need one more service, off by default because its image is about 1 GB:

```
docker compose --profile ai up --build
```

It is a small FastAPI service with the model `paraphrase-multilingual-MiniLM-L12-v2`, used as it is, without training. It runs on the processor, without a key and without sending a text to another company.

### Search by meaning

![A search in Arabic finds a question in French](docs/screenshots/search.png)

MongoDB selects the 100 closest questions within 10 km. The service compares the search with their title and content, and Rails returns at most 10, the closest meaning first. Without the service, Rails searches the words instead, and the page says so.

The test has 60 short searches in four languages for the 40 example questions, and 12 of them have no good answer. They were written with an AI assistant and [committed before the search existed](ai/evaluation/search.json). One half chose the settings: read the title and the content together, with a threshold of 0.43. The other half measured them:

| Searches of the second half | By meaning | By words |
|---|---|---|
| A good question in the first 3 | **16 of 24** | 2 of 24 |
| in French | 4 of 6 | 1 of 6 |
| in English | 4 of 6 | 0 of 6 |
| in Arabic | 6 of 6 | 0 of 6 |
| in Darija | 2 of 6 | 1 of 6 |
| when the answer is only in another language | 13 of 20 | 0 of 20 |
| No result when nothing is good | 3 of 4 | 4 of 4 |
| Precision of all the results shown | 0.37 | 1.00 |
| Recall | 0.57 | 0.07 |

What this says:

- It finds across languages, which words cannot do. That was the goal.
- **Six results in ten are off topic.** On the first half the precision was 0.71, so the settings fit those searches too well. They were not changed after the measure. The page warns that the next results can be off topic.
- It is weak in Darija: for example "فين نخلي الباليزة" (where to leave the suitcase) gives a plumber. Darija in Latin letters was not tested.
- The test is small and most searches are in another language than their answer, which is hard for the search by words. These numbers show a direction, not a guarantee.

```
docker compose run --build --rm ai python -m evaluation.evaluate_search
```

### Similar questions

While someone writes the title of a question, the app shows up to three questions already asked nearby with the same meaning, even in another language. The answer may already be there.

![A title in Arabic finds a question in French](docs/screenshots/similar-questions.png)

The service compares the new title with the titles of the 100 closest questions within 10 km. If it is off or slow, the form works the same and shows no error.

The test has 48 pairs of questions, written with an AI assistant, half with the same meaning and half close but different ("a pharmacy open at night" and "a bakery open at night"). One half of the pairs chose the threshold, 0.63. The other half measured it:

| Pairs measured | Precision | Recall |
|---|---|---|
| All (24) | 0.75 | 0.50 |
| Without Darija (16) | 1.00 | 0.50 |
| With Darija (8) | 0.50 | 0.50 |

So it misses one similar question in two, and it is weak in Darija. My first criterion (F1) gave a precision of 0.55 on the same second half. I changed it to F0.5, because a wrong suggestion disturbs more than a missing one. The test is small: these numbers show a direction, not a guarantee.

```
docker compose run --build --rm ai python -m evaluation.evaluate
```

### Development server

`docker compose up` runs Angular with its development server and Rails in development mode, so a change in the code is visible at once. In production:

- `ng build` gives static files, served by a web server such as Nginx, which also forwards `/api` to Rails over HTTPS;
- Rails runs with `RAILS_ENV=production` and a `SECRET_KEY_BASE` given by the host. The session cookie is then sent only over HTTPS;
- MongoDB has a password, and backups.

## Decisions

| Choice | Reason | Alternative |
|---|---|---|
| Distance sorted by MongoDB with `$geoNear` and a `2dsphere` index | The database reads only the closest questions and the page is always right | Sort in Ruby: every question would be loaded |
| The author chooses who can answer: 1, 3 or 10 km around the question | "Close" is not the same for a lost cat and for a school. The default is 10 km | One fixed distance |
| The distance is measured from the place of the question, and checked by the server | The interface hides the form, but only the server can refuse | Check in the browser only |
| A district or a point on the map can be used as the current place | The app stays usable when the browser does not give a position | Refuse to work without geolocation |
| `favorites` is a collection with a unique index on user and question | It does not grow inside the user, and a double like is impossible | A list of ids in the user |
| `PUT` and `DELETE` for a like | Sending the same request twice gives the same result | `POST` to switch on and off |
| Session in an encrypted, HttpOnly cookie | JavaScript cannot read it, and there is no token to store | JWT in localStorage |
| The position of a person who answers is not stored, only the distance, rounded to 100 m | Several exact distances would be enough to find where someone lives | Store the point |
| Leaflet and OpenStreetMap | Google Maps needs a key and a billing account, and this project must start for everyone. The pages only know the small interface in [`map-types.ts`](frontend/src/app/shared/map/map-types.ts), so another library is one new file | Google Maps |
| Walking time: straight line x 1.3, at 5 km/h | Streets are never straight. 1.3 is an estimate, so the interface says "env." | A routing service |
| Reading is public, writing needs an account | A newcomer can look before signing up | Everything behind the sign-in |
| Each house is two pictures: the house, and its lights on a transparent background | The windows light up from the data, with one line of CSS. The five houses weigh about 280 kB together. The animations are CSS too, and stay still when the system asks for less motion | A video or an animation library |
| The houses were generated with an AI tool, then cut out and assembled for this page | My first houses were drawn in code and looked mechanical. The taxi, the plates, the tiles and the layout are still code | Free stock images |
| The language is chosen when the app starts, and changing it loads the page again | Every text is a simple constant, and TypeScript refuses a missing translation | A translation library, which changes the language without loading the page |
| The preferences stay in the browser | They work without an account, and the first image has the right colours | Save them in the account, to find them on another device |
| Signals and small services, no NgRx | The shared state is three values: the user, the place, the message on screen | A store |

## API

All routes are under `/api/v1`, in JSON. Errors always have the same shape, with a stable code. Details in [docs/api.md](docs/api.md).

| Method | Route | |
|---|---|---|
| POST | `/users` | Sign up |
| POST, DELETE | `/session` | Sign in, sign out |
| GET, PATCH | `/me` | My account, change my name |
| PATCH | `/me/password` | Change my password |
| GET | `/me/questions` | The questions I asked |
| GET | `/questions?lat=&lng=&page=` | Nearby questions, the closest first |
| POST | `/questions` | Ask |
| GET | `/questions/search?text=&lat=&lng=` | Search nearby, by meaning |
| GET | `/questions/similar?title=&lat=&lng=` | Similar questions nearby |
| GET | `/questions/:id` | One question |
| GET, POST | `/questions/:id/answers` | Read, answer |
| PUT, DELETE | `/questions/:id/favorite` | Like, unlike |
| GET | `/favorites` | My favorites |

## Tests

With the app running:

```
docker compose exec backend bundle exec rspec
docker compose exec backend bin/rubocop
docker compose exec frontend npm test -- --watch=false
docker compose exec frontend npm run lint
docker compose run --build --rm e2e
docker compose run --build --rm ai pytest
```

- **RSpec:** every route, known distances, the exact limit of each reach, pagination, simultaneous likes, database stopped.
- **Angular tests:** the pages with a fake server and a fake map. Drafts, likes that fail, undo, error messages.
- **Browser test (Playwright):** one complete journey, on a computer and on a 360 px phone. It adds a question and an account to the local database.
- **pytest:** the AI service, with the real model.

GitHub Actions runs all of them, and starts the app with the same command as above.

## Limits, and what I would do next

- **A position can be faked.** The browser sends it, and a place can also be chosen by hand. The server checks the distance, not the truth. I would compare with the city of the IP address and limit how fast a person can move.
- **A like and its counter are two writes.** If the server stops between them, the counter is wrong by one. A MongoDB transaction would fix it, but it needs a replica set.
- **Signing out deletes the cookie of the browser.** A copy of the cookie would still work, because the server keeps no list of sessions. I would store the sessions in MongoDB.
- **There is no email confirmation and no "forgot password".** Both need an email service.
- **Nothing can be edited, deleted or reported** by the users. This comes before opening the app to the public.
- **An account cannot be deleted by its owner.** The privacy page says it. A real launch would need it first, with a review of the legal pages by a professional.
- **The search compares the 100 closest questions one by one.** With many more, I would store the 384 numbers of each question and use a vector index.
- **The free images of OpenStreetMap are not made for heavy traffic.** I would use a paid provider, with one address to change.
- **Not tested with a screen reader or on a real phone.** I tested the keyboard, the contrast and a 360 px screen in a desktop browser.
