"""Chooses the threshold with one half of the pairs, then measures it on the other half.

Run it with: docker compose run --build --rm ai python -m evaluation.evaluate
"""

import json
from collections import defaultdict
from pathlib import Path
from typing import NamedTuple

from app.similarity import similarity


class Pair(NamedTuple):
    languages: str
    similar: bool
    score: float


def read_halves() -> tuple[list[Pair], list[Pair]]:
    """One pair of each group for the choice, the next one for the measure, and so on."""
    halves: tuple[list[Pair], list[Pair]] = ([], [])
    seen: dict[tuple[str, bool], int] = defaultdict(int)
    for row in json.loads(Path(__file__).with_name("pairs.json").read_text("utf-8")):
        group = (row["languages"], row["similar"])
        score = similarity(row["first"], row["second"])
        halves[seen[group] % 2].append(Pair(*group, score))
        seen[group] += 1
    return halves


def precision_and_recall(pairs: list[Pair], threshold: float) -> tuple[float, float]:
    shown = [pair.similar for pair in pairs if pair.score >= threshold]
    precision = sum(shown) / len(shown) if shown else 1.0
    recall = sum(shown) / sum(pair.similar for pair in pairs)
    return precision, recall


def quality(pairs: list[Pair], threshold: float) -> float:
    """The F0.5 score: precision counts more than recall.

    A wrong suggestion disturbs someone who is writing. A missed one costs nothing.
    """
    precision, recall = precision_and_recall(pairs, threshold)
    return 1.25 * precision * recall / (0.25 * precision + recall) if recall else 0.0


def report(name: str, pairs: list[Pair], threshold: float) -> None:
    precision, recall = precision_and_recall(pairs, threshold)
    print(f"{name:<22}{len(pairs):>6}{precision:>11.2f}{recall:>8.2f}")


if __name__ == "__main__":
    choice, measure = read_halves()
    threshold = max((step / 100 for step in range(20, 96)), key=lambda step: quality(choice, step))

    print(f"Best threshold on the first half: {threshold}\n")
    print(f"{'':<22}{'pairs':>6}{'precision':>11}{'recall':>8}")
    report("First half", choice, threshold)
    report("Second half", measure, threshold)
    report("  with Darija", [pair for pair in measure if "darija" in pair.languages], threshold)
    report(
        "  without Darija", [pair for pair in measure if "darija" not in pair.languages], threshold
    )
