# Vercel's Python function entry point; the Flask app owns /api/sora/chat.
from backend.app import app

__all__ = ["app"]
