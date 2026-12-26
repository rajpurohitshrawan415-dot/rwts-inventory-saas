
from uuid import uuid4

from sqlalchemy import delete

from app.db.database import SessionLocal
from app.models.user import User
from app.models.email_otp import EmailOTP

from app.services.auth_service import (
    create_email_otp,
    verify_email_otp,
    register_user,
)


db = SessionLocal()

suffix = uuid4().hex[:10]
verified_email = f"verified-{suffix}@example.com"
unverified_email = f"unverified-{suffix}@example.com"

try:
    # Test 1: Verified email registration
    otp = create_email_otp(db, verified_email)
    verify_email_otp(db, verified_email, otp)

    user = register_user(
        db,
        verified_email,
        "Test User",
        "Temporary-Test-Password-123!",
    )

    print("Verified registration:", "SUCCESS")
    print("Email verified:", user.is_email_verified)

    # Test 2: Unverified email registration
    create_email_otp(db, unverified_email)

    try:
        register_user(
            db,
            unverified_email,
            "Unverified User",
            "Temporary-Test-Password-123!",
        )
        print("Unverified registration: FAILED")
    except ValueError:
        print("Unverified registration: REJECTED")

    # Test 3: Duplicate account registration
    try:
        register_user(
            db,
            verified_email,
            "Duplicate User",
            "Temporary-Test-Password-123!",
        )
        print("Duplicate registration: FAILED")
    except ValueError:
        print("Duplicate registration: REJECTED")

finally:
    db.rollback()

    # Remove temporary test records
    db.execute(
        delete(User).where(User.email == verified_email)
    )

    db.execute(
        delete(EmailOTP).where(
            EmailOTP.email.in_([
                verified_email,
                unverified_email,
            ])
        )
    )

    db.commit()
    db.close()

    print("Temporary test records cleaned up.")
