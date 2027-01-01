from flask import Flask, jsonify, request
from flask_cors import CORS
from werkzeug.exceptions import RequestEntityTooLarge

from backend.auth import authenticate_api_request
from backend.sora.routes import sora


def create_app():
    app = Flask(__name__)
    app.config["MAX_CONTENT_LENGTH"] = 100_000
    CORS(
        app,
        resources={
            r"^/api/sora/chat$": {
                "origins": ["https://romsay.vercel.app"],
                "methods": ["POST", "OPTIONS"],
                "allow_headers": ["Content-Type", "Authorization"],
            },
        },
    )
    @app.before_request
    def protect_api():
        if (request.path == "/api" or request.path.startswith("/api/")) and request.method != "OPTIONS":
            return authenticate_api_request()

    app.register_blueprint(sora)

    @app.get("/health")
    def health():
        return jsonify(status="ok")

    @app.errorhandler(RequestEntityTooLarge)
    def too_large(_error):
        return jsonify(error="The conversation is too large."), 413

    return app


app = create_app()

if __name__ == "__main__":
    app.run(host="127.0.0.1", port=5000, debug=False)
