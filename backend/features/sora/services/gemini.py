"""Gemini access stays server-side. No chat messages are stored."""
import os
import re

import httpx
from google import genai
from google.genai import types

from backend.features.sora.prompts.system import SYSTEM_INSTRUCTION


class SoraConfigurationError(Exception):
    pass


class SoraProviderError(Exception):
    pass


class SoraTimeoutError(Exception):
    pass


def _model_name(name):
    return (name or '').removeprefix('models/')


def _eligible(model):
    name = _model_name(getattr(model, 'name', '')).lower()
    actions = getattr(model, 'supported_actions', None) or []
    return (name.startswith('gemini-') and 'flash' in name
            and not any(tag in name for tag in ('-image', '-audio', '-tts', '-live', '-vision'))
            and any(str(action).lower().replace('_', '') == 'generatecontent' for action in actions))


def _sort_key(model):
    name = _model_name(model.name).lower()
    version = re.search(r'gemini-(\d+)(?:[.-](\d+))?', name)
    major, minor = (int(version.group(1)), int(version.group(2) or 0)) if version else (0, 0)
    stable = not any(tag in name for tag in ('preview', 'exp', 'experimental', 'latest'))
    return (stable, major, minor, 'lite' not in name, name)


def select_model(client, requested=''):
    # Only choose models actually listed for this key and able to generate content.
    models = [model for model in client.models.list() if _eligible(model)]
    if requested:
        found = next((m for m in models if _model_name(m.name) == _model_name(requested)), None)
        if not found:
            raise SoraConfigurationError('The configured Gemini Flash model is unavailable for this API key.')
        return found.name
    if not models:
        raise SoraConfigurationError('No Gemini Flash model is available for this API key.')
    return max(models, key=_sort_key).name


def generate_reply(messages):
    api_key = os.environ.get('GEMINI_API_KEY', '').strip()
    if not api_key:
        raise SoraConfigurationError('Sora is not configured yet. Please contact the site administrator.')
    try:
        # SDK HTTP timeouts are expressed in milliseconds.
        with genai.Client(api_key=api_key, http_options=types.HttpOptions(timeout=20000)) as client:
            model = select_model(client, os.environ.get('GEMINI_MODEL', '').strip())
            contents = [types.Content(role='user' if m['role'] == 'user' else 'model', parts=[types.Part.from_text(text=m['content'])]) for m in messages]
            response = client.models.generate_content(model=model, contents=contents, config=types.GenerateContentConfig(system_instruction=SYSTEM_INSTRUCTION))
            text = response.text
            if not text or not text.strip():
                raise SoraProviderError('Sora could not respond to that message. Please try again.')
            return text.strip()
    except SoraConfigurationError:
        raise
    except (httpx.TimeoutException, TimeoutError) as exc:
        raise SoraTimeoutError('Sora took too long to respond. Please try again.') from exc
    except SoraProviderError:
        raise
    except Exception as exc:
        # Do not expose SDK errors, API keys, or provider response details to clients.
        raise SoraProviderError('Sora is temporarily unavailable. Please try again.') from exc
