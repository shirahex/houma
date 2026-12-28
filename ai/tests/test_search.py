from fastapi.testclient import TestClient

from app.main import app
from evaluation.word_search import shared_words

CANDIDATES = [
    {"id": "vet", "text": "Un vétérinaire patient pour un chat très peureux ? Il se cache."},
    {"id": "swimming", "text": "Swimming lessons for adults? I am 34 and I never learned."},
]


def search(text: str) -> list[str]:
    response = TestClient(app).post("/search", json={"text": text, "candidates": CANDIDATES})
    assert response.status_code == 200
    return [result["id"] for result in response.json()["results"]]


def test_finds_a_question_in_another_language_with_a_few_words() -> None:
    assert search("apprendre à nager") == ["swimming"]
    assert search("طبيب بيطري للقطط") == ["vet"]


def test_finds_nothing_when_there_is_nothing() -> None:
    assert search("restaurant japonais") == []


def test_the_search_by_words_ignores_accents_and_needs_half_of_the_words() -> None:
    assert shared_words("Veterinaire CHAT", "Un vétérinaire pour un chat ?") == 1
    assert shared_words("vétérinaire chien", "Un vétérinaire pour un chat ?") == 0.5
    assert shared_words("un", "Un vétérinaire") == 0
