
import os
from pathlib import Path
from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
from google import genai

# Load environment variables
load_dotenv(Path(__file__).with_name(".env"))

app = Flask(__name__)
CORS(app)

# Connect to Gemini AI
api_key = os.getenv("GEMINI_API_KEY")

if not api_key:
    raise ValueError("Gemini API key is missing. Check backend/.env")

client = genai.Client(api_key=api_key)


@app.route("/")
def home():
    return "AI Performance Feedback Generator is running!"


@app.route("/generate-feedback", methods=["POST"])
def generate_feedback():

    data = request.get_json(silent=True) or {}

    name = str(data.get("name", "")).strip()
    role = data.get("role", "")
    comments = str(data.get("comments", "")).strip()

    if not name or role not in ["Student", "Employee"]:
        return jsonify({"error": "Invalid name or role"}), 400

    try:
        score = float(data.get("score"))
        attendance = float(data.get("attendance"))
        completion = float(data.get("completion"))

    except (TypeError, ValueError):
        return jsonify({"error": "Enter valid numeric scores"}), 400

    if any(value < 0 or value > 100
           for value in [score, attendance, completion]):
        return jsonify({
            "error": "Scores must be between 0 and 100"
        }), 400

    prompt = f"""
    You are a professional performance feedback assistant.

    Generate personalized performance feedback using the
    following information.

    Name: {name}
    Evaluation Type: {role}
    Performance Score: {score}%
    Attendance: {attendance}%
    Task Completion: {completion}%
    Additional Comments: {comments}

    Generate feedback with these five sections:

    1. Overall Performance Summary
    2. Key Strengths
    3. Areas for Improvement
    4. Actionable Recommendations
    5. Motivational Closing Message

    Instructions:
    - Use professional and simple English.
    - Provide constructive feedback.
    - Give realistic improvement suggestions.
    - Do not invent achievements.
    - Consider the evaluation type.
    - Make the feedback personalized.
    """

    try:

        response = client.models.generate_content(
            model="model=gemini-3.5-flash-lite",
            contents=prompt
        )

        feedback = response.text

        if not feedback:
            return jsonify({
                "error": "AI returned an empty response"
            }), 502

        return jsonify({
            "name": name,
            "role": role,
            "score": score,
            "attendance": attendance,
            "completion": completion,
            "feedback": feedback
        })

    except Exception as error:

        print("Gemini API Error:", str(error))

        return jsonify({
            "error": "Unable to generate feedback. Check your Gemini API configuration."
        }), 500


if __name__ == "__main__":
    app.run(debug=True, port=5000)
