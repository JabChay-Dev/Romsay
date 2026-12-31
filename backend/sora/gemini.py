"""Gemini access stays server-side. No chat messages are stored."""

import logging
import os
import re
import time

import httpx
from google import genai
from google.genai import types

from .conversation import KHMER, reply_language, unsupported_script
from .prompts import instruction
from .scope import redirect, within_scope
from .website import SITE_GUIDE


class WrongScript(Exception):
    pass


class SoraConfigurationError(Exception):
    pass


class SoraProviderError(Exception):
    pass


class SoraTimeoutError(Exception):
    pass


def _model_name(name):
    return (name or "").removeprefix("models/")


def _eligible(model):
    name = _model_name(getattr(model, "name", "")).lower()
    actions = getattr(model, "supported_actions", None) or []
    return (
        name.startswith("gemini-")
        and "flash" in name
        and not any(tag in name for tag in ("-image", "-audio", "-tts", "-live", "-vision"))
        and any(str(action).lower().replace("_", "") == "generatecontent" for action in actions)
    )


def _sort_key(model):
    name = _model_name(model.name).lower()
    version = re.search(r"gemini-(\d+)(?:[.-](\d+))?", name)
    major, minor = (int(version.group(1)), int(version.group(2) or 0)) if version else (0, 0)
    stable = not any(tag in name for tag in ("preview", "exp", "experimental", "latest"))
    return (stable, major, minor, "lite" not in name, name)


def select_model(client, requested=""):
    # Only choose models actually listed for this key and able to generate content.
    models = [model for model in client.models.list() if _eligible(model)]
    if requested:
        found = next((m for m in models if _model_name(m.name) == _model_name(requested)), None)
        if not found:
            raise SoraConfigurationError(
                "The configured Gemini Flash model is unavailable for this API key."
            )
        return found.name
    if not models:
        raise SoraConfigurationError("No Gemini Flash model is available for this API key.")
    return max(models, key=_sort_key).name


_cache = None
log = logging.getLogger(__name__)
log.setLevel(logging.INFO)


def cached_model(client, key):
    global _cache
    requested = os.getenv("GEMINI_MODEL", "").strip()
    identity = (hash(key), requested)
    if _cache and _cache[0] == identity and time.monotonic() < _cache[1]:
        return _cache[2]
    model = select_model(client, requested)
    _cache = identity, time.monotonic() + 600, model
    return model


def stream_reply(messages, context="", streaming=True):
    global _cache
    key = os.getenv("GEMINI_API_KEY", "").strip()
    if not key:
        raise SoraConfigurationError(
            "Sora is not configured yet. Please contact the site administrator."
        )
    language = reply_language(messages)
    started = time.monotonic()
    sent = False
    approved = False
    contents = []
    for i, m in enumerate(messages):
        parts = [types.Part.from_text(text=m["content"])]
        if not i and context:
            parts.insert(0, types.Part.from_text(text=context))
        contents.append(types.Content(role="user" if m["role"] == "user" else "model", parts=parts))
    for attempt in range(2):
        try:
            options = types.HttpOptions(
                timeout=20000, retry_options=types.HttpRetryOptions(attempts=1)
            )
            with genai.Client(api_key=key, http_options=options) as client:
                model = cached_model(client, key)
                if not approved:
                    if not within_scope(client, model, messages):
                        yield redirect(messages)
                        return
                    approved = True
                args = dict(
                    model=model,
                    contents=contents,
                    config=types.GenerateContentConfig(
                        system_instruction=SITE_GUIDE + instruction(language)
                    ),
                )
                chunks = (
                    client.models.generate_content_stream(**args)
                    if streaming
                    else [client.models.generate_content(**args)]
                )
                length = 0
                prefix = ""
                for chunk in chunks:
                    text = chunk.text or ""
                    if unsupported_script(text) or (language == "English" and KHMER.search(text)):
                        raise WrongScript()
                    if language == "Khmer" and not sent:
                        prefix += text
                        if not KHMER.search(prefix):
                            if len(prefix) > 40:
                                raise WrongScript()
                            continue
                        text = prefix
                    if not sent and not text.strip():
                        continue

                    if text:
                        sent = True
                        yield text[: 4000 - length]
                        length += len(text)
                        if length >= 4000:
                            break
                if not sent and prefix.strip():
                    raise WrongScript()
                if not sent:
                    raise SoraProviderError(
                        "Sora could not respond to that message. Please try again."
                    )
                log.info("sora success elapsed_ms=%d", 1000 * (time.monotonic() - started))
                return
        except WrongScript:
            if not sent and not attempt:
                continue
            error = "សូមព្យាយាមម្ដងទៀត។" if language == "Khmer" else "Please try again."
            raise SoraProviderError(error) from None
        except (SoraConfigurationError, SoraProviderError):
            raise
        except Exception as exc:
            code = getattr(exc, "code", None)
            timeout = isinstance(exc, (httpx.TimeoutException, TimeoutError))
            if code == 404:
                _cache = None
            log.warning(
                "sora failure type=%s status=%s elapsed_ms=%d",
                type(exc).__name__,
                code if isinstance(code, int) else "-",
                1000 * (time.monotonic() - started),
            )
            if (
                not sent
                and not attempt
                and time.monotonic() - started < 8
                and (code in (404, 429, 500, 502, 503, 504) or isinstance(exc, httpx.NetworkError))
            ):
                time.sleep(0.5)
                continue
            if timeout:
                raise SoraTimeoutError("Sora took too long to respond. Please try again.") from exc
            raise SoraProviderError("Sora is temporarily unavailable. Please try again.") from exc


def generate_reply(messages, **kwargs):
    return "".join(stream_reply(messages, streaming=False, **kwargs)).strip()
