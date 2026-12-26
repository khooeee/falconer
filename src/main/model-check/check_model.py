"""Show an AI model one test picture and print what it made of it, as one line of JSON.

Falconer hands this file to the Python in the task's own environment, so it reaches the model just
as a run does: same provider, same key, same request format. Usage: check_model.py MODEL [SERVER]
"""

import json
import os
import random
import sys

import numpy as np
from inspect_robots.defaults import init_dotenv
from inspect_robots_agent import LLMAgentPolicy, png_data_url

COLOURS = {"red": (220, 40, 40), "green": (40, 170, 60), "blue": (40, 80, 220), "yellow": (245, 215, 40)}
# As big as the pictures from the MuJoCo cameras.
SIZE = 200
TIMEOUT_S = 60.0

NAME = {"type": "string", "enum": list(COLOURS)}
TOOL = {
    "type": "function",
    "function": {
        "name": "report_colours",
        "description": "Report the colours in the picture.",
        "parameters": {
            "type": "object",
            "properties": {"left": NAME, "right": NAME},
            "required": ["left", "right"],
        },
    },
}
QUESTION = (
    "The left half of this picture is one colour and the right half is another. "
    "Look at it, then respond with exactly one report_colours tool call."
)


def picture(left: str, right: str) -> np.ndarray:
    """Two plain halves: easy for any model that sees, and a poor bet for one that guesses."""
    image = np.empty((SIZE, SIZE, 3), np.uint8)
    image[:, : SIZE // 2] = COLOURS[left]
    image[:, SIZE // 2 :] = COLOURS[right]
    return image


def ask(shown: list[str], **connection: object) -> list[str] | None:
    """The two colours the model reported, or None if it did not use the tool."""
    policy = LLMAgentPolicy(wire_capture=False, max_retries=2, timeout_s=TIMEOUT_S, **connection)
    content = [
        {"type": "text", "text": QUESTION},
        {"type": "image_url", "image_url": {"url": png_data_url(picture(*shown))}},
    ]
    # The policy's own client, because the policy picks a different one for each provider.
    reply = policy._client.complete(
        [{"role": "user", "content": content}], [TOOL], reasoning_effort=policy._effort
    )
    for call in reply.tool_calls:
        try:
            answer = json.loads(call.arguments)
            return [str(answer["left"]).lower(), str(answer["right"]).lower()]
        except (ValueError, KeyError, TypeError):
            continue
    return None


def main(model: str, server: str = "") -> None:
    init_dotenv(os.environ)
    shown = random.sample(list(COLOURS), 2)
    result = {"shown": shown, "seen": None, "error": None}
    try:
        result["seen"] = ask(shown, model=model, base_url=server or None)
    except Exception as problem:  # Whatever went wrong would also stop the run, so report it.
        result["error"] = str(problem) or type(problem).__name__
    print(json.dumps(result))


if __name__ == "__main__":
    main(*sys.argv[1:])
