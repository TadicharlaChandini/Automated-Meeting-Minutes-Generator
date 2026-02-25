import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.application import MIMEApplication
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
import io
from datetime import datetime, timedelta

SMTP_SERVER = "smtp.gmail.com"
SMTP_PORT = 587

SENDER_EMAIL = "YOUR_EMAIL_ID"
APP_PASSWORD = "YOUR_PASSWORD"


# ---------------- PDF GENERATION ----------------
def generate_pdf(title, summary, action_items):
    buffer = io.BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4

    y = height - 50
    pdf.setFont("Helvetica-Bold", 14)
    pdf.drawString(50, y, title)

    y -= 30
    pdf.setFont("Helvetica", 11)
    pdf.drawString(50, y, "Summary:")
    y -= 20

    if isinstance(summary, list):
        lines = summary
    else:
        lines = summary.split(". ")

    for line in lines:
        pdf.drawString(60, y, line)
        y -= 15

    y -= 10
    pdf.drawString(50, y, "Action Items:")
    y -= 20

    for item in action_items:
        task = item["task"] if isinstance(item, dict) else item
        pdf.drawString(60, y, f"- {task}")
        y -= 15

    pdf.showPage()
    pdf.save()

    buffer.seek(0)
    return buffer


# ---------------- ICS GENERATION ----------------
def generate_ics(title, deadline_date):
    event_date = datetime.strptime(str(deadline_date), "%Y-%m-%d")
    end_date = event_date + timedelta(hours=1)

    ics_content = f"""BEGIN:VCALENDAR
VERSION:2.0
BEGIN:VEVENT
SUMMARY:{title}
DTSTART:{event_date.strftime('%Y%m%dT090000')}
DTEND:{end_date.strftime('%Y%m%dT100000')}
DESCRIPTION:Meeting scheduled via MOM.ai
END:VEVENT
END:VCALENDAR
"""

    return ics_content


# ---------------- EMAIL SENDING ----------------
def send_mom_email_with_pdf(to_email, title, summary, action_items, deadline=None):
    msg = MIMEMultipart()
    msg["From"] = SENDER_EMAIL
    msg["To"] = to_email
    msg["Subject"] = f"Minutes of Meeting – {title}"

    # Convert summary if list
    if isinstance(summary, list):
        summary_text = "\n".join(summary)
    else:
        summary_text = summary

    body = f"""
Hi,

Please find attached the Minutes of Meeting.

Summary:
{summary_text}

Action Items:
"""

    for item in action_items:
        task = item["task"] if isinstance(item, dict) else item
        body += f"- {task}\n"

    body += "\nRegards,\nMOM.ai"

    msg.attach(MIMEText(body, "plain"))

    # 📎 Attach PDF
    pdf_buffer = generate_pdf(title, summary, action_items)
    attachment = MIMEApplication(pdf_buffer.read(), _subtype="pdf")
    attachment.add_header(
        "Content-Disposition",
        "attachment",
        filename="meeting_minutes.pdf"
    )
    msg.attach(attachment)

    # 📎 Attach Calendar Invite if deadline exists
    if deadline:
        ics_content = generate_ics(title, deadline)
        ics_attachment = MIMEApplication(ics_content, _subtype="calendar")
        ics_attachment.add_header(
            "Content-Disposition",
            "attachment",
            filename="meeting_invite.ics"
        )
        msg.attach(ics_attachment)

    server = smtplib.SMTP(SMTP_SERVER, SMTP_PORT)
    server.starttls()
    server.login(SENDER_EMAIL, APP_PASSWORD)
    server.send_message(msg)
    server.quit()