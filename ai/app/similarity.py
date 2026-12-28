"""Compares short texts by meaning, in any of the languages of the model.

The model turns a text into 384 numbers. Two texts that mean the same thing give two lists
of numbers that point in the same direction, even when the languages are different.
"""

from functools import lru_cache

import numpy as np
from fastembed import TextEmbedding

MODEL = "sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2"


@lru_cache(maxsize=1)
def load_model(download: bool = False) -> TextEmbedding:
    return TextEmbedding(MODEL, threads=2, local_files_only=not download)


@lru_cache(maxsize=10_000)
def embed(text: str) -> np.ndarray:
    """The direction of a text. The cache matters: the same questions come back at every request."""
    vector = next(iter(load_model().embed([text])))
    return vector / np.linalg.norm(vector)


def similarity(first: str, second: str) -> float:
    """1 for the same meaning, around 0 for nothing in common."""
    return float(embed(first) @ embed(second))


def search_score(search: str, title: str, content: str) -> float:
    """How close a question is to a search: its title alone, or its title and content."""
    return max(similarity(search, title), similarity(search, f"{title} {content}"))
