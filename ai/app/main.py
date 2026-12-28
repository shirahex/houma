from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from pydantic import BaseModel, Field

from app.similarity import embed, similarity

# Both only make sense with the model in similarity.py.
# Two questions that mean the same thing: chosen with evaluation/evaluate.py.
THRESHOLD = 0.63
# A question that answers a short search: lower, chosen with evaluation/evaluate_search.py.
SEARCH_THRESHOLD = 0.43


class Candidate(BaseModel):
    id: str
    text: str = Field(max_length=700)


class RankRequest(BaseModel):
    text: str = Field(min_length=1, max_length=200)
    candidates: list[Candidate] = Field(max_length=100)


class Match(BaseModel):
    id: str
    score: float


class RankResponse(BaseModel):
    results: list[Match]


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    embed("The first text is slow because it loads the model.")
    yield


app = FastAPI(title="Houma, questions compared by meaning", lifespan=lifespan)


def closest(request: RankRequest, threshold: float) -> RankResponse:
    """The candidates above the threshold, the closest meaning first."""
    matches = [
        Match(id=candidate.id, score=similarity(request.text, candidate.text))
        for candidate in request.candidates
    ]
    kept = [match for match in matches if match.score >= threshold]
    return RankResponse(results=sorted(kept, key=lambda match: match.score, reverse=True))


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/rank")
def rank(request: RankRequest) -> RankResponse:
    """The candidates that mean almost the same thing as the text."""
    return closest(request, THRESHOLD)


@app.post("/search")
def search(request: RankRequest) -> RankResponse:
    """The candidates that can answer a search of a few words."""
    return closest(request, SEARCH_THRESHOLD)
