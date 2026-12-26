
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.db.database import get_db
from app.models.email_otp import EmailOTP
from app.models.user import User

from app.schemas.auth import (
    OTPRequest,
    OTPVerify,
    OTPLoginRequest,
    SetPassword,
    LoginRequest,
    PasswordResetComplete,
    AuthResponse,
    UserResponse,
)

from app.services.auth_service import (
    create_email_otp,
    verify_email_otp,
    register_user,
    authenticate_user,
    authenticate_user_with_otp,
    reset_user_password,
)

from app.services.email_service import send_otp_email


router = APIRouter(prefix="/auth", tags=["Authentication"])


def send_otp_safely(
    db: Session,
    email: str,
    purpose: str,
):
    try:
        otp = create_email_otp(db, email, purpose)
        send_otp_email(email, otp, purpose)
        return {"message": "If the account is eligible, an OTP will be sent."}

    except ValueError as error:
        raise HTTPException(400, str(error))

    except Exception:
        db.rollback()

        record = db.scalar(
            select(EmailOTP)
            .where(
                EmailOTP.email == email.strip().lower(),
                EmailOTP.purpose == purpose,
                EmailOTP.is_used.is_(False),
            )
            .order_by(EmailOTP.created_at.desc())
            .limit(1)
        )

        if record:
            record.is_used = True
            db.commit()

        raise HTTPException(
            502,
            "Email delivery failed. Please try again later."
        )


@router.post("/otp/request")
def request_otp(
    data: OTPRequest,
    db: Session = Depends(get_db),
):
    email = str(data.email).strip().lower()
    purpose = data.purpose

    if purpose not in {"registration", "login", "password_reset"}:
        raise HTTPException(400, "Invalid OTP purpose")

    user = db.scalar(
        select(User).where(User.email == email)
    )

    if purpose == "registration":
        if user:
            raise HTTPException(
                400,
                "An account with this email already exists"
            )

    elif purpose in {"login", "password_reset"}:
        if not user or not user.is_active or not user.is_email_verified:
            return {
                "message": "If the account is eligible, an OTP will be sent."
            }

    return send_otp_safely(db, email, purpose)


@router.post("/otp/verify")
def verify_otp(
    data: OTPVerify,
    db: Session = Depends(get_db),
):
    if data.purpose != "registration":
        raise HTTPException(400, "Invalid OTP purpose")

    try:
        verify_email_otp(
            db,
            str(data.email),
            data.otp,
            "registration",
        )

        return {"message": "Email verified successfully."}

    except ValueError as error:
        raise HTTPException(400, str(error))


@router.post("/register", response_model=UserResponse)
def register(
    data: SetPassword,
    db: Session = Depends(get_db),
):
    try:
        user = register_user(
            db,
            str(data.email),
            data.full_name,
            data.password,
        )

        return {
            "id": str(user.id),
            "email": user.email,
            "full_name": user.full_name,
            "is_email_verified": user.is_email_verified,
        }

    except ValueError as error:
        raise HTTPException(400, str(error))


@router.post("/login", response_model=AuthResponse)
def login(
    data: LoginRequest,
    db: Session = Depends(get_db),
):
    try:
        return authenticate_user(
            db,
            str(data.email),
            data.password,
        )

    except ValueError as error:
        raise HTTPException(401, str(error))


@router.post("/otp/login", response_model=AuthResponse)
def otp_login(
    data: OTPLoginRequest,
    db: Session = Depends(get_db),
):
    try:
        return authenticate_user_with_otp(
            db,
            str(data.email),
            data.otp,
        )

    except ValueError as error:
        raise HTTPException(401, str(error))


@router.post("/password-reset/complete")
def complete_password_reset(
    data: PasswordResetComplete,
    db: Session = Depends(get_db),
):
    try:
        reset_user_password(
            db,
            str(data.email),
            data.otp,
            data.new_password,
        )

        return {
            "message": "Password reset successfully. Please sign in."
        }

    except ValueError as error:
        raise HTTPException(400, str(error))
