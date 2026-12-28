"""A search without AI: the baseline of the evaluation.

The Rails API uses the same rule when this service is off (backend/app/queries/word_search.rb).
"""

import re
import unicodedata

MIN_LETTERS = 3


def words(text: str) -> set[str]:
    """The words of a text, without capitals, accents and very short words."""
    letters = unicodedata.normalize("NFKD", text.lower())
    plain = "".join(letter for letter in letters if not unicodedata.combining(letter))
    return {word for word in re.split(r"[\W_]+", plain) if len(word) >= MIN_LETTERS}


def shared_words(query: str, text: str) -> float:
    """The share of the words of the query that are in the text. Half of them is enough."""
    wanted = words(query)
    return len(wanted & words(text)) / len(wanted) if wanted else 0.0
