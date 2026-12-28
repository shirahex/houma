from fastapi.testclient import TestClient

from app.main import app

QUESTIONS = [
    {
        "id": "vet",
        "title": "Un vétérinaire patient pour un chat très peureux ?",
        "content": "Il se cache.",
    },
    {
        "id": "swimming",
        "title": "Swimming lessons for adults?",
        "content": "I am 34 and I never learned.",
    },
]


def scores(text: str) -> dict[str, float]:
    response = TestClient(app).post("/search", json={"text": text, "candidates": QUESTIONS})
    assert response.status_code == 200
    return {result["id"]: result["score"] for result in response.json()["results"]}


def test_the_question_with_the_same_meaning_is_far_ahead_in_another_language() -> None:
    swimming = scores("apprendre à nager")
    assert swimming["swimming"] > swimming["vet"] + 0.3

    vet = scores("طبيب بيطري للقطط")
    assert vet["vet"] > vet["swimming"] + 0.3


def test_every_question_has_a_score_even_when_nothing_is_close() -> None:
    result = scores("restaurant japonais")
    assert result.keys() == {"vet", "swimming"}
    assert max(result.values()) < 0.4
