"""Measures the search by meaning, and compares it with a search by words.

One half of the queries chooses the settings. The other half is only used to measure.
Run it with: docker compose run --build --rm ai python -m evaluation.evaluate_search
"""

import json
from collections import defaultdict
from collections.abc import Callable
from pathlib import Path
from typing import NamedTuple

from app.similarity import similarity
from evaluation.word_search import shared_words

SHOWN = 10
TOP = 3
NAMES = {"fr": "French", "en": "English", "ar": "Arabic", "darija": "Darija"}

Score = Callable[[str, str, str], float]

# Three ways to read a question. The first half of the queries chooses one.
READINGS: dict[str, Score] = {
    "title": lambda query, title, _: similarity(query, title),
    "title and content together": lambda query, title, content: similarity(
        query, f"{title} {content}"
    ),
    "best of title and content": lambda query, title, content: max(
        similarity(query, title), similarity(query, content)
    ),
}


class Query(NamedTuple):
    language: str
    text: str
    relevant: set[str]


class Quality(NamedTuple):
    precision: float
    recall: float

    @property
    def f1(self) -> float:
        total = self.precision + self.recall
        return 2 * self.precision * self.recall / total if total else 0.0


DATA = json.loads(Path(__file__).with_name("search.json").read_text("utf-8"))
QUESTIONS = DATA["questions"]
LANGUAGE_OF = {question["id"]: question["language"] for question in QUESTIONS}


def read_halves() -> tuple[list[Query], list[Query]]:
    """In each language, one query for the choice, the next one for the measure, and so on."""
    halves: tuple[list[Query], list[Query]] = ([], [])
    seen: dict[tuple[str, bool], int] = defaultdict(int)
    for row in DATA["queries"]:
        query = Query(row["language"], row["text"], set(row["relevant"]))
        group = (query.language, bool(query.relevant))
        halves[seen[group] % 2].append(query)
        seen[group] += 1
    return halves


def search(query: Query, score: Score, threshold: float) -> list[str]:
    scores = {q["id"]: score(query.text, q["title"], q["content"]) for q in QUESTIONS}
    ranked = sorted(scores, key=lambda id_: scores[id_], reverse=True)
    return [id_ for id_ in ranked if scores[id_] >= threshold][:SHOWN]


def quality(queries: list[Query], score: Score, threshold: float) -> Quality:
    """Precision: the good results among all the results shown. Recall: the good ones found."""
    shown = good = expected = 0
    for query in queries:
        results = search(query, score, threshold)
        shown += len(results)
        good += len(query.relevant.intersection(results))
        expected += len(query.relevant)
    return Quality(good / shown if shown else 0.0, good / expected)


def is_found(query: Query, score: Score, threshold: float) -> bool:
    return bool(query.relevant.intersection(search(query, score, threshold)[:TOP]))


def is_across_languages(query: Query) -> bool:
    return all(LANGUAGE_OF[id_] != query.language for id_ in query.relevant)


def report(name: str, queries: list[Query], score: Score, threshold: float) -> None:
    answerable = [query for query in queries if query.relevant]
    impossible = [query for query in queries if not query.relevant]

    def found(group: list[Query]) -> str:
        return f"{sum(is_found(query, score, threshold) for query in group)} of {len(group)}"

    silent = sum(not search(query, score, threshold) for query in impossible)
    precision, recall = quality(queries, score, threshold)
    print(f"\n{name}")
    print(f"  A good question in the first {TOP}:  {found(answerable)}")
    for language, label in NAMES.items():
        print(f"    {label:<30}{found([q for q in answerable if q.language == language])}")
    across = [query for query in answerable if is_across_languages(query)]
    print(f"    {'Only in another language':<30}{found(across)}")
    print(f"  No result when there is none:   {silent} of {len(impossible)}")
    print(f"  Precision {precision:.2f}, recall {recall:.2f}")


def choose(queries: list[Query]) -> tuple[str, float]:
    best = {}
    for reading, score in READINGS.items():
        thresholds = [step / 100 for step in range(10, 91)]
        threshold = max(thresholds, key=lambda step: quality(queries, score, step).f1)
        best[reading] = (threshold, quality(queries, score, threshold))
    print("Settings tried on the first half")
    for reading, (threshold, result) in best.items():
        print(
            f"  {reading:<28}threshold {threshold:.2f}  precision {result.precision:.2f}"
            f"  recall {result.recall:.2f}  F1 {result.f1:.2f}"
        )
    reading = max(best, key=lambda name: best[name][1].f1)
    return reading, best[reading][0]


if __name__ == "__main__":
    choice, measure = read_halves()
    reading, threshold = choose(choice)
    print(f"\nChosen: {reading}, {threshold}. Measured on the {len(measure)} other queries.")
    report("Search by meaning", measure, READINGS[reading], threshold)
    report(
        "Search by words",
        measure,
        lambda query, title, content: shared_words(query, f"{title} {content}"),
        0.5,
    )
