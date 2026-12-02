from __future__ import annotations

import logging
import os

from dotenv import load_dotenv
from flask import Flask, jsonify, request

from humanizer import HumanizerError, humanize_text

load_dotenv()

app = Flask(__name__)
app.config["MAX_CONTENT_LENGTH"] = 1 * 1024 * 1024

logging.basicConfig(level=logging.INFO)
MAX_INPUT_CHARS = int(os.getenv("MAX_INPUT_CHARS", "12000"))
ALLOWED_STYLES = {"natural", "academic", "professional", "conversational"}


@app.get("/api/health")
def health():
    configured = bool(os.getenv("GEMINI_API_KEY", "").strip())
    return jsonify({
        "status": "ok",
        "service": "AI Humanizer API",
        "provider": "Google Gemini",
        "api_key_configured": configured,
    })


@app.post("/api/humanize")
def humanize():
    data = request.get_json(silent=True)
    if not isinstance(data, dict):
        return jsonify({"error": "Request body must be valid JSON."}), 400

    text = data.get("text")
    style = data.get("style", "natural")

    if not isinstance(text, str) or not text.strip():
        return jsonify({"error": "Please enter some text to rewrite."}), 400

    text = text.strip()
    if len(text) > MAX_INPUT_CHARS:
        return jsonify({
            "error": f"Text is too long. Maximum allowed length is {MAX_INPUT_CHARS:,} characters."
        }), 413

    if style not in ALLOWED_STYLES:
        return jsonify({"error": "Choose a valid writing style."}), 400

    try:
        result = humanize_text(text, style)
        return jsonify({
            "success": True,
            "original": text,
            "humanized": result["text"],
            "warnings": result["warnings"],
            "model": result["model"],
        })
    except HumanizerError as exc:
        return jsonify({"error": str(exc)}), 502
    except Exception:
        app.logger.exception("Unexpected humanization error")
        return jsonify({"error": "An unexpected server error occurred."}), 500


if __name__ == "__main__":
    debug = os.getenv("FLASK_DEBUG", "true").lower() == "true"
    app.run(host="127.0.0.1", port=5000, debug=debug)
