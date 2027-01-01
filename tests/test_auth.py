import os
import unittest
from unittest.mock import patch, Mock
import httpx
from backend.app import create_app
from backend.auth import verify_user

class AuthTests(unittest.TestCase):
    def setUp(self): self.client = create_app().test_client()
    def test_missing_token_returns_401(self):
        self.assertEqual(self.client.post('/api/sora/chat', json={}).status_code, 401)
    @patch('backend.auth.verify_user', return_value=None)
    def test_invalid_or_expired_token_returns_401(self, verify):
        response = self.client.post('/api/sora/chat', headers={'Authorization': 'Bearer bad'}, json={})
        self.assertEqual(response.status_code, 401)
        verify.assert_called_once_with('bad')
    @patch('backend.auth.verify_user', side_effect=RuntimeError())
    def test_auth_outage_fails_closed(self, _verify):
        self.assertEqual(self.client.post('/api/sora/chat', headers={'Authorization': 'Bearer x'}, json={}).status_code, 503)
    @patch('backend.auth.verify_user', return_value={'id': 'verified-id'})
    def test_verified_user_reaches_validation(self, _verify):
        self.assertEqual(self.client.post('/api/sora/chat', headers={'Authorization': 'Bearer x'}, json={}).status_code, 400)
    def test_preflight_allows_authorization(self):
        response = self.client.options('/api/sora/chat', headers={'Origin':'https://romsay.vercel.app', 'Access-Control-Request-Method':'POST', 'Access-Control-Request-Headers':'authorization,content-type'})
        self.assertIn('authorization', response.headers.get('Access-Control-Allow-Headers', '').lower())
    @patch.dict(os.environ, {'SUPABASE_URL':'https://example.supabase.co','SUPABASE_ANON_KEY':'public-key'})
    @patch('backend.auth.httpx.get')
    def test_verify_uses_supabase_and_rejects_bad_token(self, get):
        get.return_value = Mock(status_code=401)
        self.assertIsNone(verify_user('invalid'))
        self.assertEqual(get.call_args.args[0], 'https://example.supabase.co/auth/v1/user')
        self.assertEqual(get.call_args.kwargs['headers']['Authorization'], 'Bearer invalid')
    @patch.dict(os.environ, {'SUPABASE_URL':'https://example.supabase.co','SUPABASE_ANON_KEY':'public-key'})
    @patch('backend.auth.httpx.get', side_effect=httpx.ConnectError('offline'))
    def test_verify_failure_closed(self, _get):
        with self.assertRaises(RuntimeError): verify_user('token')
