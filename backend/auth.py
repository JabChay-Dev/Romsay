"""Verify access tokens with the configured Supabase Auth server, never caller-supplied IDs."""
import os
from urllib.parse import urlsplit

import httpx
from flask import g, jsonify, request


def verify_user(token):
    url = os.environ.get('SUPABASE_URL', '').rstrip('/')
    key = os.environ.get('SUPABASE_ANON_KEY', '')
    parsed = urlsplit(url)
    if parsed.scheme != 'https' or not parsed.netloc or not key:
        raise RuntimeError('Authentication is not configured')
    try:
        response = httpx.get(f'{url}/auth/v1/user', headers={'apikey': key, 'Authorization': f'Bearer {token}'}, timeout=8, follow_redirects=False)
    except httpx.HTTPError as exc:
        raise RuntimeError('Authentication service unavailable') from exc
    if response.status_code in (400, 401, 403):
        return None
    if response.status_code != 200:
        raise RuntimeError('Authentication service unavailable')
    try:
        user = response.json()
    except ValueError as exc:
        raise RuntimeError('Invalid authentication response') from exc
    return user if isinstance(user, dict) and isinstance(user.get('id'), str) and user['id'] else None


def authenticate_api_request():
    """Fail closed for API calls; Flask skips this for CORS preflight only."""
    value = request.headers.get('Authorization', '')
    scheme, _, token = value.partition(' ')
    if scheme.lower() != 'bearer' or not token or ' ' in token:
        return jsonify(error='Please sign in to continue.'), 401
    try:
        user = verify_user(token)
    except RuntimeError:
        return jsonify(error='Authentication is temporarily unavailable.'), 503
    if not user:
        return jsonify(error='Your session is invalid or expired. Please sign in again.'), 401
    g.user = user
    return None
