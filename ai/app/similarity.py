"""Compares short texts by meaning, in any of the languages of the model.

The model turns a text into 1024 numbers. Two texts that mean the same thing give two lists
of numbers that point in the same direction, even when the languages are different.
"""

from functools import lru_cache

import numpy as np
from fastembed import TextEmbedding
from fastembed.common.model_description import ModelSource, PoolingType

# BGE-M3 of the Beijing Academy of AI, used as it is. This copy has smaller numbers (int8):
# 0.57 GB instead of 2.3 GB, and faster without a graphics card.
MODEL = "bge-m3-int8"
TextEmbedding.add_custom_model(
    model=MODEL,
    sources=ModelSource(hf="Xenova/bge-m3"),
    model_file="onnx/sentence_transformers_int8.onnx",
    pooling=PoolingType.CLS,
    normalization=True,
    dim=1024,
    license="mit",
    size_in_gb=0.57,
)


@lru_cache(maxsize=1)
def load_model(download: bool = False) -> TextEmbedding:
    return TextEmbedding(MODEL, threads=4, local_files_only=not download)


@lru_cache(maxsize=10_000)
def embed(text: str) -> np.ndarray:
    """The direction of a text. The cache matters: the same questions come back at every request."""
    return next(iter(load_model().embed([text])))


def similarity(first: str, second: str) -> float:
    """1 for the same meaning, less when the meanings are far."""
    return float(embed(first) @ embed(second))
