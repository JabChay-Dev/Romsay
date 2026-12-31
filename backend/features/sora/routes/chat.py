from flask import Blueprint, jsonify, request
from werkzeug.exceptions import RequestEntityTooLarge

from backend.features.sora.services.gemini import (
    generate_reply, SoraConfigurationError, SoraProviderError, SoraTimeoutError,
)

sora = Blueprint('sora', __name__, url_prefix='/api/sora')
MAX_MESSAGES = 20
MAX_MESSAGE_LENGTH = 4000


@sora.post('/chat')
def chat():
    if not request.is_json:
        return jsonify(error='Send a JSON request.'), 415
    try:
        payload = request.get_json(silent=True)
    except RequestEntityTooLarge:
        return jsonify(error='The conversation is too large.'), 413
    if not isinstance(payload, dict) or not isinstance(payload.get('messages'), list):
        return jsonify(error='Send a messages array.'), 400
    messages = payload['messages']
    if not 1 <= len(messages) <= MAX_MESSAGES:
        return jsonify(error='Send between 1 and 20 messages.'), 400
    clean = []
    for i, message in enumerate(messages):
        if not isinstance(message, dict) or message.get('role') != ('user' if i % 2 == 0 else 'assistant'):
            return jsonify(error='Messages must alternate between user and assistant, starting with user.'), 400
        content = message.get('content')
        if not isinstance(content, str) or not content.strip() or len(content) > MAX_MESSAGE_LENGTH:
            return jsonify(error='Each message must contain 1 to 4000 characters.'), 400
        clean.append({'role': message['role'], 'content': content.strip()})
    if clean[-1]['role'] != 'user':
        return jsonify(error='The last message must be from the user.'), 400
    try:
        reply = generate_reply(clean)
    except SoraConfigurationError as exc:
        return jsonify(error=str(exc)), 503
    except SoraTimeoutError as exc:
        return jsonify(error=str(exc)), 504
    except SoraProviderError as exc:
        return jsonify(error=str(exc)), 502
    return jsonify(reply=reply)
