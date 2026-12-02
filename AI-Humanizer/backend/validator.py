from __future__ import annotations

import re


def validate_output(original: str, rewritten: str) -> list[str]:
    """Return non-blocking quality warnings for the UI."""
    warnings: list[str] = []
    if not rewritten.strip():
        warnings.append("The model returned an empty response.")
        return warnings

    original_words = len(re.findall(r"\b\w+\b", original))
    rewritten_words = len(re.findall(r"\b\w+\b", rewritten))

    if original_words >= 40 and rewritten_words < original_words * 0.45:
        warnings.append(
            "The rewrite is much shorter than the input. Check that no important details were lost."
        )
    if original_words >= 40 and rewritten_words > original_words * 1.8:
        warnings.append(
            "The rewrite is much longer than the input. Check that it has not introduced unnecessary material."
        )

    # A deliberately conservative check: warn only if obvious numeric tokens vanish.
    numbers = set(re.findall(r"\b\d+(?:[.,]\d+)?%?\b", original))
    missing_numbers = [number for number in numbers if number not in rewritten]
    if missing_numbers:
        warnings.append(
            "Some numbers from the original are not present in the rewrite: "
            + ", ".join(sorted(missing_numbers)[:8])
            + ". Verify them manually."
        )
    return warnings
