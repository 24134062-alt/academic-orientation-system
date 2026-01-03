# Email Service for AcadPath
import aiosmtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os

# Configuration
SMTP_HOST = os.getenv("SMTP_HOST", "smtp.gmail.com")
SMTP_PORT = int(os.getenv("SMTP_PORT", "587"))
SMTP_USER = os.getenv("SMTP_USER", "")
SMTP_PASSWORD = os.getenv("SMTP_PASSWORD", "")
SENDER_EMAIL = os.getenv("SENDER_EMAIL", "noreply@acadpath.com")
SENDER_NAME = "AcadPath"

# ========================================
# EMAIL TEMPLATES
# ========================================

TEMPLATES = {
    "welcome": {
        "subject": "Welcome to AcadPath! 🎉",
        "body": """
        <h2>Welcome to AcadPath, {name}!</h2>
        <p>We're excited to have you on board. AcadPath helps you plan and track your academic journey.</p>
        <h3>Get Started:</h3>
        <ul>
            <li>📝 Set your primary goal</li>
            <li>📚 Explore courses</li>
            <li>🎯 Track your progress</li>
        </ul>
        <p><a href="https://acadpath.com/goals">Set Your First Goal →</a></p>
        <p>Happy learning!</p>
        <p>— The AcadPath Team</p>
        """
    },
    "deadline_reminder": {
        "subject": "⏰ Reminder: {title} deadline in {days} days",
        "body": """
        <h2>Deadline Reminder</h2>
        <p>Hi {name},</p>
        <p>This is a reminder that <strong>{title}</strong> is due in <strong>{days} days</strong>.</p>
        <p>Deadline: {deadline}</p>
        <p><a href="{link}">View Details →</a></p>
        <p>Good luck!</p>
        <p>— AcadPath</p>
        """
    },
    "goal_completed": {
        "subject": "🎉 Congratulations! You completed a goal!",
        "body": """
        <h2>Goal Completed! 🎉</h2>
        <p>Hi {name},</p>
        <p>Amazing work! You've completed your goal: <strong>{goal_title}</strong></p>
        <p>Keep up the great momentum!</p>
        <p><a href="https://acadpath.com/goals">Set Your Next Goal →</a></p>
        <p>— AcadPath Team</p>
        """
    },
    "password_reset": {
        "subject": "🔐 Reset Your Password",
        "body": """
        <h2>Password Reset Request</h2>
        <p>Hi {name},</p>
        <p>We received a request to reset your password. Click the link below to set a new password:</p>
        <p><a href="{reset_link}">Reset Password →</a></p>
        <p>This link expires in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
        <p>— AcadPath Security</p>
        """
    }
}

# Base HTML template
BASE_HTML = """
<!DOCTYPE html>
<html>
<head>
    <style>
        body {{ font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; line-height: 1.6; color: #333; }}
        h2 {{ color: #6366f1; }}
        a {{ color: #6366f1; text-decoration: none; }}
        a:hover {{ text-decoration: underline; }}
        ul {{ padding-left: 20px; }}
        li {{ margin: 8px 0; }}
    </style>
</head>
<body>
    <div style="max-width: 600px; margin: 0 auto; padding: 20px;">
        {content}
        <hr style="border: none; border-top: 1px solid #eee; margin: 30px 0;">
        <p style="color: #888; font-size: 12px;">
            © 2025 AcadPath. All rights reserved.<br>
            <a href="https://acadpath.com/unsubscribe">Unsubscribe</a>
        </p>
    </div>
</body>
</html>
"""

# ========================================
# EMAIL SERVICE
# ========================================

class EmailService:
    def __init__(self):
        self.enabled = bool(SMTP_USER and SMTP_PASSWORD)
        if not self.enabled:
            print("⚠️ Email service disabled (no SMTP credentials)")
    
    async def send_email(self, to_email: str, subject: str, html_content: str):
        """Send an email"""
        if not self.enabled:
            print(f"[Email Mock] To: {to_email}, Subject: {subject}")
            return True
        
        try:
            message = MIMEMultipart("alternative")
            message["Subject"] = subject
            message["From"] = f"{SENDER_NAME} <{SENDER_EMAIL}>"
            message["To"] = to_email
            
            html_part = MIMEText(BASE_HTML.format(content=html_content), "html")
            message.attach(html_part)
            
            await aiosmtplib.send(
                message,
                hostname=SMTP_HOST,
                port=SMTP_PORT,
                username=SMTP_USER,
                password=SMTP_PASSWORD,
                start_tls=True
            )
            
            print(f"[OK] Email sent to {to_email}")
            return True
            
        except Exception as e:
            print(f"[ERROR] Email failed: {e}")
            return False
    
    async def send_template(self, to_email: str, template_name: str, **kwargs):
        """Send email using a template"""
        if template_name not in TEMPLATES:
            raise ValueError(f"Template '{template_name}' not found")
        
        template = TEMPLATES[template_name]
        subject = template["subject"].format(**kwargs)
        body = template["body"].format(**kwargs)
        
        return await self.send_email(to_email, subject, body)
    
    # Convenience methods
    async def send_welcome(self, to_email: str, name: str):
        return await self.send_template(to_email, "welcome", name=name)
    
    async def send_deadline_reminder(self, to_email: str, name: str, title: str, days: int, deadline: str, link: str):
        return await self.send_template(
            to_email, "deadline_reminder",
            name=name, title=title, days=days, deadline=deadline, link=link
        )
    
    async def send_goal_completed(self, to_email: str, name: str, goal_title: str):
        return await self.send_template(to_email, "goal_completed", name=name, goal_title=goal_title)
    
    async def send_password_reset(self, to_email: str, name: str, reset_link: str):
        return await self.send_template(to_email, "password_reset", name=name, reset_link=reset_link)

# Singleton instance
email_service = EmailService()
