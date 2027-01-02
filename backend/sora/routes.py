import json

from flask import Blueprint, Response, jsonify, request
from werkzeug.exceptions import RequestEntityTooLarge

from backend.sora.conversation import urgent_reply
from backend.sora.gemini import (
    SoraConfigurationError,
    SoraProviderError,
    SoraTimeoutError,
    generate_reply,
    stream_reply,
)
from backend.sora.profile import shared_profile
from backend.sora.scope import explicit_task, redirect
from backend.sora.website import local_link, site_answer

sora = Blueprint("sora", __name__, url_prefix="/api/sora")
MAX_MESSAGES = 20
MAX_MESSAGE_LENGTH = 4000


@sora.post("/chat")
def chat():
    if not request.is_json:
        return jsonify(error="Send a JSON request."), 415
    try:
        payload = request.get_json(silent=True)
    except RequestEntityTooLarge:
        return jsonify(error="The conversation is too large."), 413
    if not isinstance(payload, dict) or not isinstance(payload.get("messages"), list):
        return jsonify(error="Send a messages array."), 400
    messages = payload["messages"]
    if not 1 <= len(messages) <= MAX_MESSAGES:
        return jsonify(error="Send between 1 and 20 messages."), 400
    clean = []
    for i, message in enumerate(messages):
        if not isinstance(message, dict) or message.get("role") != (
            "user" if i % 2 == 0 else "assistant"
        ):
            return jsonify(
                error="Messages must alternate between user and assistant, starting with user."
            ), 400
        content = message.get("content")
        if not isinstance(content, str) or not content.strip() or len(content) > MAX_MESSAGE_LENGTH:
            return jsonify(error="Each message must contain 1 to 4000 characters."), 400
        clean.append({"role": message["role"], "content": content.strip()})
    if clean[-1]["role"] != "user":
        return jsonify(error="The last message must be from the user."), 400
    recap = payload.get("recap", "")
    if not isinstance(recap, str) or len(recap) > 2500:
        return jsonify(error="Invalid chat recap."), 400
    urgent = urgent_reply(clean[-1]["content"])
    if urgent:
        return jsonify(reply=urgent, safety=True, page="support")
    if explicit_task(clean[-1]["content"]):
        return jsonify(reply=redirect(clean))
    answer = site_answer(clean)
    if answer:
        return jsonify(answer)
    details = {"earlier_excerpts": recap} if recap else {}
    profile = shared_profile()
    if profile:
        details["shared_profile"] = profile
    context = json.dumps(details, ensure_ascii=False) if details else ""
    if payload.get("stream") is True:

        def events():
            try:
                parts = []
                for chunk in stream_reply(clean, context):
                    parts.append(chunk)
                    yield json.dumps({"delta": chunk}) + "\n"
                yield json.dumps({"done": True, **local_link(clean, "".join(parts))}) + "\n"
            except (SoraConfigurationError, SoraTimeoutError, SoraProviderError) as exc:
                yield json.dumps({"error": str(exc)}) + "\n"

        return Response(
            events(),
            mimetype="application/x-ndjson",
            headers={"Cache-Control": "no-store", "X-Accel-Buffering": "no"},
        )
    try:
        reply = generate_reply(clean, context=context)
    except SoraConfigurationError as exc:
        return jsonify(error=str(exc)), 503
    except SoraTimeoutError as exc:
        return jsonify(error=str(exc)), 504
    except SoraProviderError as exc:
        return jsonify(error=str(exc)), 502
    return jsonify(reply=reply, **local_link(clean, reply))
