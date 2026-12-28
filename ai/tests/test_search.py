from fastapi.testclient import TestClient

from app.main import app

QUESTIONS = [
    {"id": "vet", "text": "Un vétérinaire patient pour un chat très peureux ? Il se cache."},
    {"id": "swimming", "text": "Swimming lessons for adults? I am 34 and I never learned."},
]


def scores(text: str) -> dict[str, float]:
    response = TestClient(app).post("/search", json={"text": text, "candidates": QUESTIONS})
    assert response.status_code == 200
    return {result["id"]: result["score"] for result in response.json()["results"]}


def closest(text: str) -> str:
    result = scores(text)
    return max(result, key=lambda id_: result[id_])


def test_the_question_with_the_same_meaning_is_the_closest_in_another_language() -> None:
    assert closest("apprendre à nager") == "swimming"
    assert closest("natation") == "swimming"
    assert closest("طبيب بيطري للقطط") == "vet"


def test_every_question_has_a_score_even_when_nothing_is_close() -> None:
    assert scores("restaurant japonais").keys() == {"vet", "swimming"}
