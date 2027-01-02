import json
import os
import unittest
from unittest.mock import patch

import httpx

from backend.app import create_app


@patch.dict(os.environ, {"SUPABASE_URL": "https://example.test", "SUPABASE_ANON_KEY": "anon"})
@patch("backend.auth.verify_user", return_value={"id": "signed-in"})
@patch("backend.sora.profile.httpx.get")
class ProfileTests(unittest.TestCase):
    def chat(self, stream=False):
        return create_app().test_client().post(
            "/api/sora/chat", headers={"Authorization": "Bearer token"},
            json={"messages": [{"role": "user", "content": "Do you remember my name?"}],
                  "stream": stream, "user_id": "other", "shared_profile": {"first_name": "spoof"}},
        )

    @patch("backend.sora.routes.generate_reply", return_value="Hello")
    def test_authenticated_opt_in_and_field_allowlist(self, reply, get, auth):
        get.return_value.json.return_value = [{"first_name": "Lin", "avatar_data": "private", "birth_date": "private"}]
        self.assertEqual(self.chat().status_code, 200)
        kwargs = get.call_args.kwargs
        self.assertEqual(kwargs["headers"]["Authorization"], "Bearer token")
        self.assertEqual(kwargs["params"]["user_id"], "eq.signed-in")
        self.assertEqual(kwargs["params"]["share_with_sora"], "is.true")
        self.assertEqual(json.loads(reply.call_args.kwargs["context"]), {"shared_profile": {"first_name": "Lin"}})

    @patch("backend.sora.routes.stream_reply", return_value=["Hello"])
    def test_stream_without_shared_profile(self, reply, get, auth):
        get.return_value.json.return_value = []
        self.assertIn(b"Hello", self.chat(True).data)
        self.assertEqual(reply.call_args.args[1], "")

    @patch("backend.sora.routes.generate_reply", return_value="Hello")
    def test_profile_unavailable(self, reply, get, auth):
        get.side_effect = httpx.ReadTimeout("offline")
        self.assertEqual(self.chat().status_code, 200)
        self.assertEqual(reply.call_args.kwargs["context"], "")
