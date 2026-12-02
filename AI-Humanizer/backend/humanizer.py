from __future__ import annotations

import os
import requests

from prompts import build_prompt
from validator import validate_output

API_URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"


class HumanizerError(Exception):
    pass


def humanize_text(text: str, style: str) -> dict:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    model = os.getenv("GEMINI_MODEL", "gemini-2.5-flash").strip()

    if not api_key or api_key == "replace_with_your_gemini_api_key":
        raise HumanizerError(
            "Gemini API key is missing. Add GEMINI_API_KEY to backend/.env and restart Flask."
        )

    prompt = build_prompt(text, style)
    url = API_URL.format(model=model)
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.7,
            "topP": 0.9,
            "maxOutputTokens": 8192
        }
    }

    try:
        response = requests.post(
            url,
            params={"key": api_key},
            json=payload,
            timeout=90,
        )
    except requests.RequestException as exc:
        raise HumanizerError(f"Could not reach the Gemini API: {exc}") from exc

    if not response.ok:
        try:
            detail = response.json().get("error", {}).get("message", response.text)
        except ValueError:
            detail = response.text
        raise HumanizerError(f"Gemini API error ({response.status_code}): {detail}")

    try:
        data = response.json()
        candidates = data.get("candidates", [])
        parts = candidates[0].get("content", {}).get("parts", [])
        output = "\n".join(
            part.get("text", "") for part in parts if part.get("text")
        ).strip()
    except (ValueError, IndexError, AttributeError, TypeError) as exc:
        raise HumanizerError("The model returned an unexpected response.") from exc

    if not output:
        block_reason = (
            data.get("promptFeedback", {}).get("blockReason")
            if isinstance(data, dict) else None
        )
        message = f"The model did not return text. Block reason: {block_reason}" if block_reason else "The model returned no text."
        raise HumanizerError(message)

    return {
        "text": output,
        "warnings": validate_output(text, output),
        "model": model,
    }
