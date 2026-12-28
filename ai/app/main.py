from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from pydantic import BaseModel, Field

from app.similarity import embed, search_score, similarity

# Two questions that mean the same thing. Chosen for the model in similarity.py,
# with evaluation/evaluate.py.
THRESHOLD = 0.63


class Candidate(BaseModel):
    id: str
    text: str = Field(max_length=700)


class RankRequest(BaseModel):
    text: str = Field(min_length=1, max_length=200)
    candidates: list[Candidate] = Field(max_length=100)


class Question(BaseModel):
    id: str
    title: str = Field(max_length=200)
    content: str = Field(max_length=500)


class SearchRequest(BaseModel):
    text: str = Field(min_length=1, max_length=200)
    candidates: list[Question] = Field(max_length=100)


class Result(BaseModel):
    id: str
    score: float


class Response(BaseModel):
    results: list[Result]


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    embed("The first text is slow because it loads the model.")
    yield


app = FastAPI(title="Houma, questions compared by meaning", lifespan=lifespan)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/rank")
def rank(request: RankRequest) -> Response:
    """The candidates that mean almost the same thing as the text, the closest first."""
    results = [
        Result(id=candidate.id, score=similarity(request.text, candidate.text))
        for candidate in request.candidates
    ]
    kept = [result for result in results if result.score >= THRESHOLD]
    return Response(results=sorted(kept, key=lambda result: result.score, reverse=True))


@app.post("/search")
def search(request: SearchRequest) -> Response:
    """How close each question is to a search. The API of the app also compares the words,
    then decides what to show: backend/app/queries/search_ranking.rb."""
    return Response(
        results=[
            Result(
                id=question.id, score=search_score(request.text, question.title, question.content)
            )
            for question in request.candidates
        ]
    )
