# API

All routes start with `/api/v1` and answer in JSON. A `POST` needs the header `Content-Type: application/json`.

## Errors

Every error has the same shape. `code` is stable and made for programs, `message` is made for developers. `fields` is empty when the error is not about a field.

```json
{
  "error": {
    "code": "validation_failed",
    "message": "Some fields are not valid.",
    "fields": {
      "password": [{ "code": "too_short", "message": "is too short (minimum is 8 characters)" }]
    }
  }
}
```

| Status | Code | When |
|---|---|---|
| 400 | `malformed_json` | The body is not valid JSON |
| 401 | `sign_in_required` | The route needs an account |
| 401 | `invalid_credentials` | Wrong email or wrong password, the answer does not say which |
| 403 | `too_far` | The person is outside the reach of the question |
| 403 | `demo_account` | Online only: the name and the password of the two demo accounts cannot be changed |
| 404 | `not_found` | Nothing has this id |
| 409 | `email_taken` | The email already has an account |
| 415 | `json_required` | A `POST` without `Content-Type: application/json` |
| 422 | `validation_failed` | At least one field is not valid |
| 422 | `location_required` | The list of questions and a new answer need a valid `lat` and `lng` |
| 429 | `too_many_requests` | More than 10 sign-in attempts in 3 minutes, for one email and one IP address, or more than 10 attempts to change a password |
| 503 | `service_unavailable` | MongoDB does not answer |

## Accounts

The session is one encrypted cookie, sent by the server at sign-up and at sign-in.

| Method | Route | Body | Success |
|---|---|---|---|
| POST | `/users` | `email`, `password` (8 characters or more), `display_name` (optional) | 201, the account, signed in |
| POST | `/session` | `email`, `password` | 201, the account |
| DELETE | `/session` | | 204, also when nobody is signed in |
| GET | `/me` | | 200, the account |
| PATCH | `/me` | `display_name`, empty to remove it | 200, the account |
| PATCH | `/me/password` | `current_password`, `password` | 204. A wrong current password gives 422 with the code `wrong` on `current_password` |

```json
{ "id": "6b319c68925e0590ee05de81", "email": "amine@example.com", "display_name": "Amine" }
```

`display_name` is `null` when the user did not give one.

## Questions

| Method | Route | Account | Success |
|---|---|---|---|
| GET | `/questions?lat=&lng=&radius_km=&page=` | | 200, one page of questions, the closest first |
| GET | `/questions/:id?lat=&lng=` | | 200, the question. `lat` and `lng` are optional |
| POST | `/questions` | needed | 201, the question |

`radius_km` is 10 by default and 50 at most. A page has 20 questions. Two questions at the same distance are sorted by id, so no question is repeated or lost between two pages.

```json
{ "questions": [], "page": 1, "next_page": false }
```

To create a question:

```json
{
  "title": "Une pharmacie ouverte la nuit ?",
  "content": "Je viens d'arriver dans le quartier.",
  "place_name": "Gauthier",
  "location": { "lat": 33.58983, "lng": -7.63063 },
  "reach_km": 3
}
```

`reach_km` is 1, 3 or 10 (the default): people within this distance can answer. The other fields are required. The limits are 120 characters for `title`, 2000 for `content` and 60 for `place_name`.

The answer adds these fields:

```json
{
  "id": "6b319c68925e0590ee05de81",
  "distance_m": 310,
  "within_reach": true,
  "answers_count": 0,
  "favorites_count": 0,
  "favorite": false,
  "author": { "id": "6b319c68925e0590ee05de80", "display_name": null },
  "created_at": "2026-12-28T00:10:00Z"
}
```

`distance_m` is a straight line, in metres. `within_reach` says if someone at this position can answer. Both are `null` when the request has no position. `favorite` says if the current user likes the question.

### My questions

`GET /me/questions?lat=&lng=&page=` needs an account. It answers 200 with one page of the questions I asked, the newest first, in the same shape as `GET /questions`. `lat` and `lng` are optional.

### Search

`GET /questions/search?text=&lat=&lng=` answers 200 with at most 10 questions within 10 km, the best first. It compares the text with the title and the content of the 100 closest questions, in two ways: the words, even half written or with a mistake, and the meaning, in any language.

```json
{ "questions": [], "by_meaning": true, "sure": false }
```

`by_meaning` is `false` when the optional service of the `ai/` folder is off. The words then decide alone: more than half of them must be in the question.

`sure` is `false` when no question clearly answers the search. The list then has the three closest by meaning, or nothing when the service is off. More than 30 searches in a minute give 429.

### Similar questions

`GET /questions/similar?title=&lat=&lng=` answers 200 with `{ "questions": [] }`: at most three questions within 10 km that mean the same thing as the title, the closest meaning first. It needs the optional service of the `ai/` folder. When this service is off or slow, the list is empty.

## Answers

| Method | Route | Account | Success |
|---|---|---|---|
| GET | `/questions/:id/answers?page=` | | 200, one page of 20 answers, the oldest first |
| POST | `/questions/:id/answers` | needed | 201, the answer |

```json
{ "content": "Oui, au coin de la rue.", "location": { "lat": 33.58961, "lng": -7.6407 } }
```

The server measures the distance from `location` to the question. It answers 403 `too_far` beyond `reach_km`. The exact limit is accepted. The author of a question follows the same rule.

```json
{
  "id": "6b319c68925e0590ee05de82",
  "content": "Oui, au coin de la rue.",
  "distance_m": 900,
  "author": { "id": "6b319c68925e0590ee05de83", "display_name": "Salma" },
  "created_at": "2026-12-28T00:12:00Z"
}
```

The position is never stored. Only the distance is kept, rounded to 100 m.

## Favorites

| Method | Route | Account | Success |
|---|---|---|---|
| PUT | `/questions/:id/favorite` | needed | 204, liked |
| DELETE | `/questions/:id/favorite` | needed | 204, not liked |
| GET | `/favorites?lat=&lng=&page=` | needed | 200, one page of questions, the last like first |

Repeating a `PUT` or a `DELETE` changes nothing. `GET /favorites` has the same shape as `GET /questions`. `lat` and `lng` are optional.

## Health

`GET /health` answers 200 when MongoDB answers, and 503 when it does not.
