
from app.db.database import SessionLocal
from app.services.auth_service import (
    create_email_otp,
    verify_email_otp,
)

db = SessionLocal()

try:
    email = "otp-test@example.com"

    otp = create_email_otp(db, email)

    print("OTP creation: SUCCESS")

    result = verify_email_otp(db, email, otp)

    print("OTP verification:", result)

except Exception as error:
    print("Test failed:", error)

finally:
    db.close()
