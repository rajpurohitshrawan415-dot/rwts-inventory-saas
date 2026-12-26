
from app.services.email_service import send_otp_email

try:
    send_otp_email(
        to_email="rajpurohitshrawan415@gmail.com",
        otp="123456",
        purpose="registration",
    )
    print("EMAIL SENT SUCCESSFULLY!")
except Exception as error:
    print("EMAIL SENDING FAILED!")
    print(error)
