from flask import Blueprint, request, jsonify
from flask_cors import cross_origin
from utils.email_service import send_mom_email_with_pdf
import os
from models.whisper_model import transcribe_audio
from models.nlp_model import generate_summary, extract_action_items, generate_insights, generate_meeting_title, extract_next_deadline
from database.db import users_collection, meetings_collection
from datetime import datetime
import pytz


meeting = Blueprint("meeting", __name__)

IST = pytz.timezone("Asia/Kolkata")



# ---------------- UPLOAD MEETING ----------------
@meeting.route("/upload", methods=["POST"])
def upload_meeting():
    try:
        audio = request.files.get("audio")
        email = request.form.get("user_id")  # ✅ email from frontend

        if not audio or not email:
            return jsonify({"error": "Missing audio or user"}), 400

        # 🔍 Find user by email
        user = users_collection.find_one({"email": email})
        if not user:
            return jsonify({"error": "User not found"}), 404

        # Save file
        os.makedirs("uploads", exist_ok=True)
        audio_path = os.path.join("uploads", audio.filename)
        audio.save(audio_path)

        # AI processing
        transcript = transcribe_audio(audio_path)
        summary = generate_summary(transcript)
        actions = extract_action_items(transcript)
        insights = generate_insights(transcript, actions)
        title = generate_meeting_title(transcript)
        deadline = extract_next_deadline(transcript)

        if isinstance(actions, str):
            actions = [actions]

        meeting_doc = {
            "user_id": user["_id"],          # ✅ ObjectId stored internally
            "user_email": email,             # optional (debug / admin)
            "title": title,
            "file_name": audio.filename,
            "transcript": transcript,
            "summary": summary,
            "action_items": actions,
            "insights": insights,
            "deadline": str(deadline),
            "created_at": datetime.now(IST),
            "email_sent": False
        }

        meetings_collection.insert_one(meeting_doc)

        return jsonify({
            "title": meeting_doc["title"],
            "summary": summary,
            "action_items": actions,
            "insights": insights,
            "deadline": str(deadline)
        })

    except Exception as e:
        print("UPLOAD ERROR:", e)
        return jsonify({"error": "Processing failed"}), 500
    
# ---------------- SEND EMAIL ----------------
@meeting.route("/send-email", methods=["POST"])
@cross_origin()
def send_email():
    try:
        data = request.get_json()

        to_email = data.get("to_email")
        title = data.get("title")
        summary = data.get("summary")
        action_items = data.get("action_items")

        if not to_email or not summary:
            return jsonify({"error": "Missing data"}), 400

        # If summary is list, convert to string
        if isinstance(summary, list):
            summary = ". ".join(summary)

        deadline = data.get("deadline")
        send_mom_email_with_pdf(
            to_email,
            title,
            summary,
            action_items,
            deadline
        )

        return jsonify({"message": "Email sent successfully"})

    except Exception as e:
        print("EMAIL ERROR:", e)
        return jsonify({"error": "Email failed"}), 500


# ---------------- HISTORY ----------------
@meeting.route("/history/<email>", methods=["GET"])
def history(email):
    try:
        user = users_collection.find_one({"email": email})
        if not user:
            return jsonify([])

        data = meetings_collection.find(
            {"user_id": user["_id"]}
        ).sort("created_at", -1)

        result = []
        for d in data:
            result.append({
                "id": str(d["_id"]),
                "title": d.get("title", "Meeting"),
                "summary": d.get("summary", ""),
                "created_at": d["created_at"]
            })

        return jsonify(result)

    except Exception as e:
        print("HISTORY ERROR:", e)
        return jsonify({"error": "Failed to fetch history"}), 500
