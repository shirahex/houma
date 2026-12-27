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
| 409 | `email_taken` | The email already has an account |
| 415 | `json_required` | A `POST` without `Content-Type: application/json` |
| 422 | `validation_failed` | At least one field is not valid |
| 429 | `too_many_requests` | More than 10 sign-in attempts in 3 minutes, for one email and one IP address |
| 503 | `service_unavailable` | MongoDB does not answer |

## Accounts

The session is one encrypted cookie, sent by the server at sign-up and at sign-in.

| Method | Route | Body | Success |
|---|---|---|---|
| POST | `/users` | `email`, `password` (8 characters or more), `display_name` (optional) | 201, the account, signed in |
| POST | `/session` | `email`, `password` | 201, the account |
| DELETE | `/session` | | 204, also when nobody is signed in |
| GET | `/me` | | 200, the account |

```json
{ "id": "6b319c68925e0590ee05de81", "email": "amine@example.com", "display_name": "Amine" }
```

`display_name` is `null` when the user did not give one.

## Health

`GET /health` answers 200 when MongoDB answers, and 503 when it does not.
