import pytest
from fastapi.testclient import TestClient

from app.main import THRESHOLD, app

PHARMACY = {"id": "pharmacy", "text": "أين توجد صيدلية مفتوحة ليلا؟"}
PLUMBER = {"id": "plumber", "text": "Un plombier pour une fuite d'eau ?"}


@pytest.fixture
def client() -> TestClient:
    return TestClient(app)


def rank(client: TestClient, text: str, candidates: list[dict[str, str]]) -> list[dict]:
    response = client.post("/rank", json={"text": text, "candidates": candidates})
    assert response.status_code == 200
    return response.json()["results"]


def test_finds_the_same_question_in_another_language(client: TestClient) -> None:
    results = rank(client, "Une pharmacie ouverte la nuit ?", [PLUMBER, PHARMACY])

    assert [result["id"] for result in results] == ["pharmacy"]


def test_puts_the_closest_first(client: TestClient) -> None:
    same = {"id": "same", "text": "Une pharmacie ouverte la nuit ?"}
    results = rank(client, "Une pharmacie ouverte la nuit ?", [PHARMACY, same])

    assert [result["id"] for result in results] == ["same", "pharmacy"]
    assert results[0]["score"] == pytest.approx(1)
    assert results[1]["score"] >= THRESHOLD


def test_accepts_no_candidate(client: TestClient) -> None:
    assert rank(client, "Une pharmacie ?", []) == []


@pytest.mark.parametrize(
    "body",
    [
        {"text": "", "candidates": []},
        {"text": "Une pharmacie ?", "candidates": [PLUMBER] * 101},
    ],
)
def test_refuses_an_empty_text_and_too_many_candidates(client: TestClient, body: dict) -> None:
    assert client.post("/rank", json=body).status_code == 422
