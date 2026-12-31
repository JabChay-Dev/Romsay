from flask import Flask, jsonify
from werkzeug.exceptions import RequestEntityTooLarge
from backend.features.sora.routes.chat import sora


def create_app():
    app = Flask(__name__)
    app.config['MAX_CONTENT_LENGTH'] = 100_000
    app.register_blueprint(sora)

    @app.errorhandler(RequestEntityTooLarge)
    def too_large(_error):
        return jsonify(error='The conversation is too large.'), 413
    return app


app = create_app()

if __name__ == '__main__':
    app.run(host='127.0.0.1', port=5000, debug=False)
