
from uuid import uuid4

from sqlalchemy import delete

from app.db.database import SessionLocal
from app.models.user import User
from app.models.email_otp import EmailOTP

from app.services.auth_service import (
    create_email_otp,
    verify_email_otp,
    register_user,
    authenticate_user,
)

from app.core.security import decode_access_token


db = SessionLocal()

email = f"login-{uuid4().hex[:10]}@example.com"
password = "Temporary-Test-Password-123!"


try:
    # Create a verified test account
    otp = create_email_otp(db, email)
    verify_email_otp(db, email, otp)

    user = register_user(
        db,
        email,
        "Login Test User",
        password,
    )

    print("Test account creation: SUCCESS")

    # Test 1: Correct credentials
    result = authenticate_user(db, email, password)

    print("Correct login:", "SUCCESS")
    print("JWT generated:", bool(result["access_token"]))

    # Test 2: Incorrect password
    try:
        authenticate_user(db, email, "WrongPassword123!")
        print("Wrong password: FAILED")
    except ValueError:
        print("Wrong password: REJECTED")

    # Test 3: Unknown email
    try:
        authenticate_user(
            db,
            "unknown@example.com",
            password,
        )
        print("Unknown email: FAILED")
    except ValueError:
        print("Unknown email: REJECTED")

    # Test 4: JWT validation
    payload = decode_access_token(result["access_token"])

    print(
        "JWT user ID matches:",
        payload["sub"] == str(user.id),
    )

    # Test 5: Inactive account
    user.is_active = False
    db.commit()

    try:
        authenticate_user(db, email, password)
        print("Inactive account: FAILED")
    except ValueError:
        print("Inactive account: REJECTED")

finally:
    db.rollback()

    db.execute(
        delete(User).where(User.email == email)
    )

    db.execute(
        delete(EmailOTP).where(EmailOTP.email == email)
    )

    db.commit()
    db.close()

    print("Temporary test records cleaned up.")
