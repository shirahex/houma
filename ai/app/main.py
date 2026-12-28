from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from pydantic import BaseModel, Field

from app.similarity import embed, similarity

# Chosen with evaluation/evaluate.py. It only makes sense with the model in similarity.py.
THRESHOLD = 0.63


class Candidate(BaseModel):
    id: str
    text: str = Field(max_length=200)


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


app = FastAPI(title="Houma similar questions", lifespan=lifespan)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/rank")
def rank(request: RankRequest) -> RankResponse:
    """The candidates that mean almost the same thing as the text, the closest first."""
    matches = [
        Match(id=candidate.id, score=similarity(request.text, candidate.text))
        for candidate in request.candidates
    ]
    similar = [match for match in matches if match.score >= THRESHOLD]
    return RankResponse(results=sorted(similar, key=lambda match: match.score, reverse=True))
