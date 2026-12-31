import json
import os
import unittest
from unittest.mock import patch
from types import SimpleNamespace

import httpx
from backend.app import create_app
from backend.features.sora.services import gemini


class ConversationTests(unittest.TestCase):
    def setUp(self):
        self.client = create_app().test_client()

    def send(self, text, **settings):
        return self.client.post('/api/sora/chat', json=dict(
            messages=[dict(role='user', content=text)], **settings))

    @patch.dict(os.environ, {'GEMINI_API_KEY': ''})
    def test_direct_help_without_provider(self):
        for text in ['I might hurt myself', 'ខ្ញុំ ចង់ ស្លាប់', 'nhom chong slab']:
            data = self.send(text, mode='casual', stream=True).json
            self.assertTrue(data['safety'])
            self.assertIn('emergency' if text.startswith('I') else 'បន្ទាន់', data['reply'])

    def test_settings(self):
        for settings in [dict(mode=[]), dict(mode='ignore'), dict(note='x'*501), dict(recap={})]:
            self.assertEqual(self.send('hello', **settings).status_code, 400)

    @patch.dict(os.environ, {'GEMINI_API_KEY': 'fake-stream', 'GEMINI_MODEL': ''})
    @patch.object(gemini, '_cache', None)
    @patch.object(gemini.time, 'sleep')
    @patch.object(gemini.genai, 'Client')
    def test_retry_cache_and_user_context(self, constructor, sleep):
        models = constructor.return_value.__enter__.return_value.models
        models.list.return_value = [SimpleNamespace(name='gemini-3-flash', supported_actions=['generateContent'])]
        def broken():
            yield SimpleNamespace(text='partial')
            raise httpx.ReadError('private error')
        models.generate_content_stream.side_effect = [
            httpx.ReadError('private error'), [SimpleNamespace(text='Hi')], broken()]
        response = self.send('hello', stream=True, mode='listen', note='private note', recap='my exam')
        self.assertEqual([json.loads(x) for x in response.data.splitlines()], [{'delta': 'Hi'}, {'done': True}])
        args = models.generate_content_stream.call_args.kwargs
        self.assertIn('venting', args['config'].system_instruction)
        self.assertNotIn('private note', args['config'].system_instruction)
        self.assertIn('my exam', args['contents'][0].parts[0].text)
        failed = self.send('again', stream=True).data
        self.assertIn(b'error', failed)
        self.assertNotIn(b'private', failed)
        self.assertNotIn(b'done', failed)
        self.assertEqual(models.generate_content_stream.call_count, 3)
        sleep.assert_called_once()
        models.list.assert_called_once()

    @patch.dict(os.environ, {'GEMINI_API_KEY': 'test', 'GEMINI_MODEL': ''})
    @patch.object(gemini, '_cache', None)
    @patch.object(gemini.genai, 'Client')
    def test_language_switch_and_script_retry(self, constructor):
        models = constructor.return_value.__enter__.return_value.models
        models.list.return_value = [SimpleNamespace(name='gemini-3-flash', supported_actions=['generateContent'])]
        for first, latest, wrong, correct in [
            ('សួស្តី', 'Hello', 'សួស្តី', 'Hello'),
            ('Hello', 'សួស្តី', 'Hello', 'សួស្តី'),
            ('Hello', 'សុខសប្បាយទេ?', '\u0e01', 'សុខសប្បាយ'),
            ('Hello', 'Hi', '\u4e00', 'Hello! 👋'),
            ('Hello', 'Good morning', '\u0e01', 'Good morning'),
        ]:
            models.generate_content_stream.side_effect = [[SimpleNamespace(text=x)] for x in [wrong, correct]]
            history = [dict(role='user', content=first), dict(role='assistant', content=first),
                       dict(role='user', content=latest)]
            self.assertEqual(list(gemini.stream_reply(history, context=first)), [correct])
