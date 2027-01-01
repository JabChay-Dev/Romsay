import os
import unittest
from types import SimpleNamespace
from unittest.mock import patch

import httpx

from backend.app import create_app
from backend.sora.gemini import (
    SoraConfigurationError,
    SoraProviderError,
    SoraTimeoutError,
    generate_reply,
    select_model,
)


def msg(content="Hello"):
    return {"role": "user", "content": content}


class SoraRouteTests(unittest.TestCase):
    def setUp(self):
        self.auth_patch = patch("backend.auth.verify_user", return_value={"id": "test-user"})
        self.auth_patch.start()
        self.addCleanup(self.auth_patch.stop)
        self.client = create_app().test_client()
        self.client.environ_base["HTTP_AUTHORIZATION"] = "Bearer test-token"

    def test_health(self):
        response = self.client.get("/health")
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json, {"status": "ok"})

    def test_cors_preflight_and_untrusted_origin(self):
        headers = {
            "Origin": "https://romsay.vercel.app",
            "Access-Control-Request-Method": "POST",
            "Access-Control-Request-Headers": "content-type",
        }
        response = self.client.options("/api/sora/chat", headers=headers)
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.headers.get("Access-Control-Allow-Origin"), headers["Origin"])
        self.assertIn("POST", response.headers.get("Access-Control-Allow-Methods", ""))
        self.assertIn(
            "content-type", response.headers.get("Access-Control-Allow-Headers", "").lower()
        )
        headers["Origin"] = "https://untrusted.example"
        response = self.client.options("/api/sora/chat", headers=headers)
        self.assertNotIn("Access-Control-Allow-Origin", response.headers)

    @patch("backend.sora.routes.generate_reply", return_value="I am listening.")
    def test_cors_actual_chat_response(self, _generate):
        response = self.client.post(
            "/api/sora/chat",
            json={"messages": [msg()]},
            headers={"Origin": "https://romsay.vercel.app"},
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(
            response.headers.get("Access-Control-Allow-Origin"), "https://romsay.vercel.app"
        )

    @patch("backend.sora.routes.generate_reply", return_value="I am listening.")
    def test_single_and_multiple_messages(self, generate):
        for messages in (
            [msg()],
            [msg("One"), {"role": "assistant", "content": "I hear you."}, msg("Two")],
        ):
            response = self.client.post("/api/sora/chat", json={"messages": messages})
            self.assertEqual(response.status_code, 200)
            self.assertEqual(response.json, {"reply": "I am listening."})
        self.assertEqual(generate.call_count, 2)
        self.assertEqual(generate.call_args.args[0][-1]["content"], "Two")

    def test_validation(self):
        cases = [
            ({}, 400),
            ({"messages": []}, 400),
            ({"messages": [msg("   ")]}, 400),
            ({"messages": [msg("a" * 4001)]}, 400),
            ({"messages": [{"role": "assistant", "content": "Hello"}]}, 400),
            ({"messages": [msg(), msg()]}, 400),
            ({"messages": [msg(), {"role": "assistant", "content": "hi"}]}, 400),
        ]
        for payload, code in cases:
            with self.subTest(payload=payload):
                self.assertEqual(self.client.post("/api/sora/chat", json=payload).status_code, code)
        self.assertEqual(
            self.client.post("/api/sora/chat", data="no", content_type="text/plain").status_code,
            415,
        )
        self.assertEqual(
            self.client.post(
                "/api/sora/chat", data="a" * 100_001, content_type="application/json"
            ).status_code,
            413,
        )

    @patch("backend.sora.routes.generate_reply")
    def test_provider_failure_and_timeout(self, generate):
        for error, status in [
            (SoraProviderError("Unavailable"), 502),
            (SoraTimeoutError("Timeout"), 504),
            (SoraConfigurationError("Not configured"), 503),
        ]:
            generate.side_effect = error
            response = self.client.post("/api/sora/chat", json={"messages": [msg()]})
            self.assertEqual(response.status_code, status)
            self.assertEqual(response.json["error"], str(error))


class ModelTests(unittest.TestCase):
    def model(self, name, actions=("generateContent",)):
        return SimpleNamespace(name=name, supported_actions=actions)

    def test_select_only_available_generate_flash(self):
        client = SimpleNamespace(
            models=SimpleNamespace(
                list=lambda: [
                    self.model("models/gemini-2.0-flash"),
                    self.model("models/gemini-3.0-flash-preview"),
                    self.model("models/gemini-4.0-pro"),
                    self.model("models/gemini-8.0-flash-image"),
                    self.model("models/gemini-9.0-flash", ("countTokens",)),
                ]
            )
        )
        self.assertEqual(select_model(client), "models/gemini-2.0-flash")
        self.assertEqual(
            select_model(client, "gemini-3.0-flash-preview"), "models/gemini-3.0-flash-preview"
        )
        with self.assertRaises(SoraConfigurationError):
            select_model(client, "gemini-not-available-flash")

    @patch.dict(os.environ, {"GEMINI_API_KEY": ""})
    def test_missing_key(self):
        with self.assertRaises(SoraConfigurationError):
            generate_reply([msg()])

    @patch.dict(os.environ, {"GEMINI_API_KEY": "fake", "GEMINI_MODEL": ""})
    @patch("backend.sora.gemini.within_scope", return_value=True)
    @patch("backend.sora.gemini.genai.Client")
    def test_sdk_success_and_timeout(self, constructor, _scope):
        client = constructor.return_value.__enter__.return_value
        client.models.list.return_value = [self.model("models/gemini-2.0-flash")]
        client.models.generate_content.return_value = SimpleNamespace(text="  Hello back  ")
        self.assertEqual(generate_reply([msg()]), "Hello back")
        kwargs = client.models.generate_content.call_args.kwargs
        self.assertEqual(kwargs["model"], "models/gemini-2.0-flash")
        self.assertEqual(kwargs["contents"][0].parts[0].text, "Hello")
        client.models.generate_content.side_effect = httpx.ReadTimeout("ignored")
        with self.assertRaises(SoraTimeoutError):
            generate_reply([msg()])
        client.models.generate_content.side_effect = RuntimeError("sensitive provider detail")
        with self.assertRaises(SoraProviderError) as caught:
            generate_reply([msg()])
        self.assertNotIn("sensitive", str(caught.exception))


if __name__ == "__main__":
    unittest.main()
