import json
from backend.features.sora.services.scope import explicit_task, redirect
from backend.features.sora.services.conversation import MODES, urgent_reply
from flask import Blueprint, Response, jsonify, request
from werkzeug.exceptions import RequestEntityTooLarge

from backend.features.sora.services.gemini import (
    generate_reply, stream_reply, SoraConfigurationError, SoraProviderError, SoraTimeoutError,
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
    mode = payload.get('mode', 'auto')
    note = payload.get('note', '')
    recap = payload.get('recap', '')
    if (not isinstance(mode, str) or mode not in MODES or not isinstance(note, str)
            or len(note) > 500 or not isinstance(recap, str) or len(recap) > 2500):
        return jsonify(error='Invalid conversation settings.'), 400
    urgent = urgent_reply(clean[-1]['content'])
    if urgent:
        return jsonify(reply=urgent, safety=True)
    if explicit_task(clean[-1]['content']):
        return jsonify(reply=redirect(clean))
    context = json.dumps({'saved_note': note, 'earlier_excerpts': recap}, ensure_ascii=False) if note or recap else ''
    if payload.get('stream') is True:
        def events():
            try:
                for chunk in stream_reply(clean, mode, context):
                    yield json.dumps({'delta': chunk}) + '\n'
                yield json.dumps({'done': True}) + '\n'
            except (SoraConfigurationError, SoraTimeoutError, SoraProviderError) as exc:
                yield json.dumps({'error': str(exc)}) + '\n'
        return Response(events(), mimetype='application/x-ndjson',
                        headers={'Cache-Control': 'no-store', 'X-Accel-Buffering': 'no'})
    try:
        reply = generate_reply(clean, mode=mode, context=context)
    except SoraConfigurationError as exc:
        return jsonify(error=str(exc)), 503
    except SoraTimeoutError as exc:
        return jsonify(error=str(exc)), 504
    except SoraProviderError as exc:
        return jsonify(error=str(exc)), 502
    return jsonify(reply=reply)
