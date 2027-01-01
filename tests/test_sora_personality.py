"""Regression tests for prompt delivery and multilingual conversation transport.

Gemini is mocked: these tests don't establish the quality or language of live AI output.
"""

import os
import unittest
from types import SimpleNamespace
from unittest.mock import patch

from backend.app import create_app
from backend.sora.prompts import SYSTEM_INSTRUCTION


class PersonalityIntegrationTests(unittest.TestCase):
    def setUp(self):
        self.auth_patch = patch("backend.auth.verify_user", return_value={"id": "test-user"})
        self.auth_patch.start()
        self.addCleanup(self.auth_patch.stop)
        self.client = create_app().test_client()
        self.client.environ_base["HTTP_AUTHORIZATION"] = "Bearer test-token"

    @patch.dict(os.environ, {"GEMINI_API_KEY": "test-key", "GEMINI_MODEL": ""})
    @patch("backend.sora.gemini.within_scope", return_value=True)
    @patch("backend.sora.gemini.genai.Client")
    def test_language_and_conversation_scenarios_reach_gemini_unchanged(self, constructor, _scope):
        gemini = constructor.return_value.__enter__.return_value
        gemini.models.list.return_value = [
            SimpleNamespace(name="models/gemini-2.0-flash", supported_actions=["generateContent"])
        ]
        scenarios = [
            (
                "Khmer casual",
                [{"role": "user", "content": "សួស្តី ថ្ងៃនេះអ្នកសុខសប្បាយទេ?"}],
                "សួស្តី! រីករាយដែលបានជជែកជាមួយអ្នក។",
            ),
            (
                "English casual",
                [{"role": "user", "content": "Hi Sora, how is your day?"}],
                "Hi! It is nice to chat with you.",
            ),
            (
                "Mixed casual",
                [{"role": "user", "content": "ថ្ងៃនេះ busy ណាស់ តែសប្បាយ!"}],
                "ស្តាប់ទៅរវល់ តែសប្បាយដែរ!",
            ),
            (
                "Xingkhmer casual",
                [{"role": "user", "content": "Sousdey Sora, thngai nih anak sok sabay te?"}],
                "Sousdey! Anak vinh?",
            ),
            (
                "Xingkhmer mixed emotional",
                [{"role": "user", "content": "Today I feel ot sabay te, khnhom mean pel stress nas."}],
                "Stress men te. Khnhom nov ti nih sdeab anak.",
            ),
            (
                "Khmer emotional",
                [{"role": "user", "content": "ខ្ញុំមានអារម្មណ៍ឯកាខ្លាំង ហើយចង់និយាយប៉ុណ្ណោះ។"}],
                "ខ្ញុំនៅទីនេះស្តាប់អ្នក។ តើមានអ្វីកើតឡើង?",
            ),
            (
                "English emotional",
                [{"role": "user", "content": "I feel lonely; I just want someone to listen."}],
                "That sounds lonely. Would you like to tell me more?",
            ),
            (
                "Mixed emotional",
                [{"role": "user", "content": "ខ្ញុំ stressed ហើយមិនចង់បាន advice ឥឡូវនេះទេ។"}],
                "ខ្ញុំស្តាប់អ្នក។ តើមានអ្វីធ្វើឲ្យអ្នក stressed?",
            ),
            (
                "Academic stress",
                [{"role": "user", "content": "I failed my exam today."}],
                "That stings. What was the exam like?",
            ),
            (
                "Relationship problems",
                [{"role": "user", "content": "I think my girlfriend is losing interest in me."}],
                "What has changed recently?",
            ),
            (
                "Venting without questions or advice",
                [{"role": "user", "content": "I'm tired of everything. Please listen, no advice or questions."}],
                "You can just let it out. I'm listening.",
            ),
            (
                "Advice requested",
                [{"role": "user", "content": "Can you suggest a way to start studying?"}],
                "You could try starting with one small topic.",
            ),
            (
                "Loneliness",
                [{"role": "user", "content": "I feel lonely tonight."}],
                "I'm here to talk with you.",
            ),
            (
                "Random topic",
                [{"role": "user", "content": "I played games all night yesterday."}],
                "Haha, what were you playing?",
            ),
            (
                "Available conversation memory",
                [{"role": "user", "content": "My dog is called Mango."},
                 {"role": "assistant", "content": "Mango is a great name."},
                 {"role": "user", "content": "What is my dog called?"}],
                "Mango!",
            ),
            (
                "Switch back to English",
                [
                    {"role": "user", "content": "Please reply in Khmer."},
                    {"role": "assistant", "content": "បាន ខ្ញុំនឹងឆ្លើយជាភាសាខ្មែរ។"},
                    {"role": "user", "content": "I had a long day."},
                ],
                "That sounds like a long day.",
            ),
        ]
        for name, messages, reply in scenarios:
            with self.subTest(scenario=name):
                gemini.models.generate_content.return_value = SimpleNamespace(text=reply)
                response = self.client.post("/api/sora/chat", json={"messages": messages})
                self.assertEqual(response.status_code, 200)
                self.assertEqual(response.json, {"reply": reply})
                kwargs = gemini.models.generate_content.call_args.kwargs
                self.assertIn(SYSTEM_INSTRUCTION.strip(), kwargs["config"].system_instruction)
                self.assertEqual(
                    [c.role for c in kwargs["contents"]],
                    ["model" if m["role"] == "assistant" else "user" for m in messages],
                )
                self.assertEqual(
                    [c.parts[0].text for c in kwargs["contents"]], [m["content"] for m in messages]
                )

    def test_system_instruction_covers_behavior_and_boundaries(self):
        for phrase in (
            "warm",
            "non-judgmental",
            "Listen first",
            "exclusively a conversational companion",
            "do not create or deliver requested artifacts",
            "companionship",
            "do not teach",
            "Khmer",
            "English",
            "code-switching",
            "latest user message",
            "not a licensed therapist",
            "emergency services",
            "confidentiality",
        ):
            with self.subTest(phrase=phrase):
                self.assertIn(phrase.lower(), SYSTEM_INSTRUCTION.lower())


if __name__ == "__main__":
    unittest.main()
