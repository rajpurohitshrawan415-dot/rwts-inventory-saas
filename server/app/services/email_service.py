
import httpx

from app.core.config import settings


BREVO_EMAIL_URL = "https://api.brevo.com/v3/smtp/email"


def send_otp_email(to_email: str, otp: str, purpose: str = "registration") -> bool:
    if not settings.BREVO_API_KEY:
        raise RuntimeError("BREVO_API_KEY is missing from .env")

    subjects = {
        "registration": "Verify your RWTS Inventory account",
        "login": "Your RWTS Inventory login OTP",
        "password_reset": "Reset your RWTS Inventory password",
    }

    subject = subjects.get(purpose, "Your RWTS Inventory OTP")

    payload = {
        "sender": {
            "name": settings.BREVO_SENDER_NAME,
            "email": settings.BREVO_SENDER_EMAIL,
        },
        "to": [{"email": to_email}],
        "subject": subject,
        "textContent": (
            f"Your RWTS Inventory OTP is {otp}.\n\n"
            "This OTP expires in 5 minutes. "
            "Do not share it with anyone."
        ),
        "htmlContent": f"""
            <div style="font-family:Arial,sans-serif;max-width:500px">
                <h2>RWTS Inventory</h2>
                <p>Your verification code is:</p>
                <h1 style="letter-spacing:8px">{otp}</h1>
                <p>This OTP expires in 5 minutes.</p>
                <p>Do not share this code with anyone.</p>
            </div>
        """,
    }

    headers = {
        "accept": "application/json",
        "api-key": settings.BREVO_API_KEY,
        "content-type": "application/json",
    }

    response = httpx.post(
        BREVO_EMAIL_URL,
        json=payload,
        headers=headers,
        timeout=20.0,
    )

    if response.status_code != 201:
        raise RuntimeError(
            f"Brevo email failed: {response.status_code} - {response.text}"
        )

    return True
