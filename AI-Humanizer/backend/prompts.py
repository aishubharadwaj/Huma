STYLE_INSTRUCTIONS = {
    "natural": (
        "Use clear, natural, readable language. Vary sentence length where it "
        "helps comprehension. Avoid formulaic transitions and unnecessary "
        "repetition. Keep the writer's original level of formality."
    ),
    "academic": (
        "Use a measured academic tone. Preserve technical terminology, "
        "qualifications, citations, and the strength of every claim. Do not "
        "invent sources or make claims sound more certain than the original."
    ),
    "professional": (
        "Use concise, polished professional language. Prioritise clarity, "
        "specificity, and logical flow without making the text stiff."
    ),
    "conversational": (
        "Use a warm, straightforward conversational tone. Prefer familiar "
        "words while preserving important detail. Do not add forced slang."
    ),
}


def build_prompt(text: str, style: str) -> str:
    instructions = STYLE_INSTRUCTIONS.get(style, STYLE_INSTRUCTIONS["natural"])
    return f"""
You are a careful writing editor. Revise the supplied text according to the
style instructions below.

STYLE:
{instructions}

NON-NEGOTIABLE EDITING RULES:
- Preserve the author's meaning, facts, intent, and important details.
- Do not add statistics, examples, citations, sources, names, or claims.
- Do not remove caveats, uncertainty, or limitations.
- Preserve quoted material, URLs, code, equations, and citation markers unless
  a small grammatical correction is clearly necessary.
- Keep technical terms accurate.
- Do not deliberately add errors, awkward wording, or random variation.
- Return only the revised text, with no preamble or explanation.

TEXT TO EDIT:
<text>
{text}
</text>
""".strip()
