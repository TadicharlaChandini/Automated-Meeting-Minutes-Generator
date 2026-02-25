from flask import Flask, jsonify
from flask_cors import CORS
from routes.auth import auth
from routes.meeting import meeting

app = Flask(__name__)
CORS(app, supports_credentials=True)

@app.route("/")
def home():
    return jsonify({"status": "Backend is running successfully"})

app.register_blueprint(auth)
app.register_blueprint(meeting)

if __name__ == "__main__":
    app.run(debug=True, threaded=False)