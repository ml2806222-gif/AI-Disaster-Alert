from pymongo import MongoClient

try:
    client = MongoClient("mongodb://localhost:27017/")
    client.admin.command("ping")
    print("✅ MongoDB Connected Successfully")
except Exception as e:
    print("❌ MongoDB Error:", e)
db = client["disaster_db"] 
alerts = db["alerts"]
from flask import Flask, request, jsonify
from flask_cors import CORS
from reportlab.pdfgen import canvas
from flask import send_file
import joblib
import pandas as pd

app = Flask(__name__)
CORS(app)

model = joblib.load("../ai_model/disaster_model.pkl")

import smtplib
from email.mime.text import MIMEText

def send_alert_email(risk):

    sender_email = "ml2806222@gmail.com"
    sender_password = "gxzzevlwlcowgwqm"
    receiver_email = "ml2806222@gmail.com"

    print("Email:", sender_email)
    print("Password Length:", len(sender_password))

    subject = "🚨 Disaster Alert Notification"

    body = f"""
    AI Disaster Alert System

    Current Risk Level: {risk}

    Please take necessary precautions.

    Stay Safe.
    """

    msg = MIMEText(body)
    msg["Subject"] = subject
    msg["From"] = sender_email
    msg["To"] = receiver_email

    try:
        server = smtplib.SMTP("smtp.gmail.com", 587)
        server.starttls()

        server.login(sender_email, sender_password)

        server.sendmail(
            sender_email,
            receiver_email,
            msg.as_string()
        )

        print("✅ Email Sent Successfully")

    except Exception as e:
        print("❌ Email Error:", e)

    finally:
        server.quit()

@app.route("/")
def home():
    return "AI Disaster Prediction API Running Successfully!"

@app.route("/predict", methods=["POST"])
def predict():

    data = request.json

    sample = pd.DataFrame({
        'temp': [data['temp']],
        'humidity': [data['humidity']],
        'rainfall': [data['rainfall']],
        'wind': [data['wind']],
        'pressure': [data['pressure']]
    })

    prediction = int(model.predict(sample)[0])

    alerts.insert_one({
        "temp": data["temp"],
        "humidity": data["humidity"],
        "rainfall": data["rainfall"],
        "wind": data["wind"],
        "pressure": data["pressure"],
        "risk": prediction
    })

    print("✅ Data Saved To MongoDB")

    if prediction == 2:
        send_alert_email("HIGH RISK")
    elif prediction == 1:
        send_alert_email("MEDIUM RISK")

    return jsonify({"risk": prediction})

@app.route("/download-report")
def download_report():

    pdf_file = "disaster_report.pdf"

    c = canvas.Canvas(pdf_file)

    c.setTitle("AI Disaster Report")

    c.setFont("Helvetica-Bold", 18)
    c.drawString(100, 800, "AI Disaster Report")

    c.setFont("Helvetica", 12)
    c.drawString(100, 760, "Location: Chennai")
    c.drawString(100, 740, "Temperature: 35 C")
    c.drawString(100, 720, "Humidity: 78 %")
    c.drawString(100, 700, "Risk Level: HIGH")

    c.save()

    return send_file(pdf_file, as_attachment=True)

@app.route("/history")
def history():

    records = []

    for item in alerts.find():
        item["_id"] = str(item["_id"])
        records.append(item)

    return jsonify(records)

if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)