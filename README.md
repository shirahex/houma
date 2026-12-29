# Houma

Ask a question about a place, and get answers from people who are close to it.

**Online: https://houma-six.vercel.app** The first questions can take a few seconds, because the free server stops when nobody visits. The search by meaning works only on a laptop: [why](#development-and-online-version). The two demo accounts [below](#start) work there too.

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

Online, everybody shares these two accounts, so their name and their password cannot be changed.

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

All nine work, including the three optional ones. I also added:

- **A first page** that explains the idea with real data: the five nearest questions live in the five houses of a street, and a ruler shows who can answer.
- **"Mes questions"**, to come back to what I asked and read the answers.
- **A profile page:** day or night, language, usual reach of my questions, my place, my name and my password.
- **Information pages:** about, frequent questions, contact, privacy, terms and legal notice. They describe what the code does with the data.
- **[Search](#search)**, with half a word, a mistake or another language: "cour" finds "cours", "plombier" finds "بلومبي" and "صيدلية" finds a question written in French.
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
  app/queries/       lists read from MongoDB, page by page, and the search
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

Two features compare texts by meaning. They need one more service, off by default because its image is about 1.5 GB:

```
docker compose --profile ai up --build
```

It is a small FastAPI service with the open model [BGE-M3](https://huggingface.co/BAAI/bge-m3) (MIT licence), used as it is, without training. It runs on the processor, without a key and without sending a text to another company.

### Search

![A search in Arabic finds a question in French](docs/screenshots/search.png)

MongoDB selects the 100 closest questions within 10 km. Each one then gets two scores:

- **The words**, in Ruby ([word_search.rb](backend/app/queries/word_search.rb)). "cour" finds "cours", "ecole" finds "école" and "vetrinaire" finds "vétérinaire". Darija borrows many French words, so the words are also compared by their sound across the two alphabets ([sound.rb](backend/app/queries/sound.rb)): "plombier" and "plombi" find "بلومبي".
- **The meaning**, in the Python service. "piscine" finds "Swimming lessons for adults?".

One good score is enough, and the best sum comes first ([search_ranking.rb](backend/app/queries/search_ranking.rb)). When no question has a good score, the page says so and shows the three closest. Without the service, the words decide alone, and the page says it too.

My first version compared only the meaning. It could not find "cours" in a title that contains it, and its test did not show it, because almost all its searches were in another language than the answer. I saw it by using the app. A second test has short words, half words and mistakes. 100 searches chose the settings and the model. 63 others, [committed before the change](https://github.com/shirahex/houma/commit/658dabe), only measured the result:

| A good question in the first 3 | First version | Now | Now, without the service |
|---|---|---|---|
| A word of the question | 8 of 10 | 10 of 10 | 10 of 10 |
| Half a word | 3 of 9 | 8 of 9 | 8 of 9 |
| A spelling mistake | 4 of 8 | 8 of 8 | 7 of 8 |
| A word in another language | 8 of 11 | 10 of 11 | 1 of 11 |
| Darija in Latin letters | 1 of 6 | 2 of 6 | 0 of 6 |
| A sentence | 4 of 7 | 5 of 7 | 0 of 7 |
| **All** | **28 of 51** | **43 of 51** | **26 of 51** |
| No answer exists, and the page is not sure | 11 of 12 | 12 of 12 | 12 of 12 |
| Precision of the sure results | 0.57 | 0.94 | 0.94 |
| Recall of the sure results | 0.51 | 0.51 | 0.48 |

- **Darija in Latin letters is still weak**, above all in a sentence like "bghit nt3llem n3oum" (I want to learn to swim).
- **The sure results contain only half of the good questions.** The model puts the questions in a good order, but its score does not separate a good answer from a bad one. The others can only appear under "the closest".
- I tried five models with the searches of the choice. A bigger version of the first model and a small E5 were not better. A model that reads the search and the question together (a reranker) was not better either, and took about 5 seconds to read 40 questions.
- The searches are invented, not typed by real users, and 63 is a small number. Real searches could give other results.

With the service started:

```
docker compose exec backend bin/rails search:evaluate
```

### Similar questions

While someone writes the title of a question, the app shows up to three questions already asked nearby with the same meaning, even in another language. The answer may already be there.

![A title in Arabic finds a question in French](docs/screenshots/similar-questions.png)

The service compares the new title with the titles of the 100 closest questions within 10 km. If it is off or slow, the form works the same and shows no error.

The test has 48 invented pairs of questions, half with the same meaning and half close but different ("a pharmacy open at night" and "a bakery open at night"). One half of the pairs chose the threshold, 0.72. The other half measured it:

| Pairs measured | Precision | Recall |
|---|---|---|
| All (24) | 0.70 | 0.58 |
| Without Darija (16) | 0.86 | 0.75 |
| With Darija (8) | 0.33 | 0.25 |

It is weak in Darija. The model was chosen for the search: with the first model this feature had a precision of 0.75 and a recall of 0.50, and it was better in Darija (0.50 and 0.50). I kept one model for both, because two would need much more memory. The threshold has the best F0.5 on the first half, because a wrong suggestion disturbs more than a missing one. With only 24 pairs measured, one pair more or less changes these numbers a lot.

```
docker compose run --build --rm ai python -m evaluation.evaluate
```

### Development and online version

`docker compose up` runs Angular with its development server and Rails in development mode, so a change in the code is visible at once.

The [Dockerfile](Dockerfile) at the root builds the version for the internet, in one image: Rails in production mode gives the API and the files built by Angular, at one address. On Vercel, [vercel.json](vercel.json) uses it for `/api` only, and the network of Vercel sends the files of Angular. Vercel stops Rails after five minutes without a visitor. The database is on MongoDB Atlas. The secret key and the address of the database are typed in Vercel, never in the code.

The model of the search by meaning needs about 1 GB of memory, so the online version searches the words only, and the page says how to try the AI on a laptop.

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
| GET | `/questions/search?text=&lat=&lng=` | Search nearby, by words and meaning |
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

- **A position can be faked.** The browser sends it, and a place can also be chosen by hand. The server checks the distance, but it cannot check the position itself. I would compare with the city of the IP address and limit how fast a person can move.
- **A like and its counter are two writes.** If the server stops between them, the counter is wrong by one. A MongoDB transaction would fix it, but it needs a replica set.
- **Signing out deletes the cookie of the browser.** A copy of the cookie would still work, because the server keeps no list of sessions. I would store the sessions in MongoDB.
- **The sign-up tells if an email already has an account.** The sign-in gives the same answer for an unknown email and a wrong password, but the sign-up says that the email is taken, so somebody can test an address. I would always give the same answer and send the rest by email, which needs an email service.
- **Online, Vercel keeps the complete address of the requests for one hour.** This address contains the position and the words of a search. Rails removes them from its own log. I would send them in the body of the request.
- **There is no email confirmation and no "forgot password".** Both need an email service.
- **Nothing can be edited, deleted or reported** by the users. This comes before opening the app to the public.
- **An account cannot be deleted by its owner.** The privacy page says it. A real launch would need it first, with a review of the legal pages by a professional.
- **The search compares the 100 closest questions one by one.** With many more, I would store the 1024 numbers of each question and use a vector index.
- **The free images of OpenStreetMap are not made for heavy traffic.** I would use a paid provider, with one address to change.
- **Not tested with a screen reader.** I tested the keyboard, the contrast, a 360 px screen and a real phone.
