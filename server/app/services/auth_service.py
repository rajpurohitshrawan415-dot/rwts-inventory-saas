
from datetime import datetime, timedelta, timezone

from sqlalchemy import select
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.core.security import (
    generate_otp,
    hash_otp,
    verify_otp,
    hash_password,
    verify_password,
    create_access_token,
)

from app.models.email_otp import EmailOTP
from app.models.user import User
from app.models.workspace import Workspace
from app.models.membership import WorkspaceMembership


OTP_EXPIRY_MINUTES = 5
OTP_RESEND_COOLDOWN_SECONDS = 60
MAX_OTP_ATTEMPTS = 5
REGISTRATION_PROOF_MINUTES = 10

ALLOWED_PURPOSES = {
    "registration",
    "login",
    "password_reset",
}


def normalize_email(email: str) -> str:
    return email.strip().lower()


def create_auth_response(user: User) -> dict:
    return {
        "access_token": create_access_token(str(user.id)),
        "token_type": "bearer",
        "user_id": str(user.id),
        "email": user.email,
        "full_name": user.full_name,
    }


def create_email_otp(
    db: Session,
    email: str,
    purpose: str = "registration",
) -> str:
    email = normalize_email(email)

    if purpose not in ALLOWED_PURPOSES:
        raise ValueError("Invalid OTP purpose")

    now = datetime.now(timezone.utc)

    latest_otp = db.scalar(
        select(EmailOTP)
        .where(
            EmailOTP.email == email,
            EmailOTP.purpose == purpose,
        )
        .order_by(EmailOTP.created_at.desc())
        .limit(1)
    )

    if latest_otp:
        created_at = latest_otp.created_at

        if created_at.tzinfo is None:
            created_at = created_at.replace(tzinfo=timezone.utc)

        elapsed = (now - created_at).total_seconds()

        if elapsed < OTP_RESEND_COOLDOWN_SECONDS:
            raise ValueError(
                "Please wait before requesting another OTP"
            )

    previous_otps = db.scalars(
        select(EmailOTP).where(
            EmailOTP.email == email,
            EmailOTP.purpose == purpose,
            EmailOTP.is_used.is_(False),
        )
    ).all()

    for old_otp in previous_otps:
        old_otp.is_used = True

    otp = generate_otp()

    db.add(
        EmailOTP(
            email=email,
            otp_hash=hash_otp(otp),
            purpose=purpose,
            expires_at=now + timedelta(
                minutes=OTP_EXPIRY_MINUTES
            ),
        )
    )

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise

    return otp


def verify_email_otp(
    db: Session,
    email: str,
    otp: str,
    purpose: str = "registration",
) -> bool:
    email = normalize_email(email)

    if purpose not in ALLOWED_PURPOSES:
        raise ValueError("Invalid OTP purpose")

    if not otp.isdigit() or len(otp) != 6:
        raise ValueError("OTP must contain exactly 6 digits")

    try:
        record = db.scalar(
            select(EmailOTP)
            .where(
                EmailOTP.email == email,
                EmailOTP.purpose == purpose,
                EmailOTP.is_used.is_(False),
            )
            .order_by(EmailOTP.created_at.desc())
            .limit(1)
            .with_for_update()
        )

        if not record:
            raise ValueError(
                "No active OTP found. Request a new one."
            )

        now = datetime.now(timezone.utc)
        expires_at = record.expires_at

        if expires_at.tzinfo is None:
            expires_at = expires_at.replace(
                tzinfo=timezone.utc
            )

        if expires_at <= now:
            record.is_used = True
            db.commit()
            raise ValueError(
                "OTP has expired. Request a new one."
            )

        if record.attempts >= MAX_OTP_ATTEMPTS:
            record.is_used = True
            db.commit()
            raise ValueError(
                "Maximum attempts reached. Request a new OTP."
            )

        if not verify_otp(otp, record.otp_hash):
            record.attempts += 1

            if record.attempts >= MAX_OTP_ATTEMPTS:
                record.is_used = True
                db.commit()
                raise ValueError(
                    "Maximum attempts reached. Request a new OTP."
                )

            remaining = MAX_OTP_ATTEMPTS - record.attempts
            db.commit()

            raise ValueError(
                f"Incorrect OTP. {remaining} attempts remaining."
            )

        record.is_used = True
        record.verified_at = now
        db.commit()

        return True

    except ValueError:
        raise
    except Exception:
        db.rollback()
        raise


def register_user(
    db: Session,
    email: str,
    full_name: str,
    password: str,
) -> User:
    email = normalize_email(email)
    full_name = full_name.strip()

    if len(full_name) < 2:
        raise ValueError("Full name must contain at least 2 characters")

    if len(password) < 8:
        raise ValueError("Password must contain at least 8 characters")

    try:
        existing_user = db.scalar(
            select(User).where(User.email == email)
        )

        if existing_user:
            raise ValueError(
                "An account with this email already exists"
            )

        verification = db.scalar(
            select(EmailOTP)
            .where(
                EmailOTP.email == email,
                EmailOTP.purpose == "registration",
                EmailOTP.is_used.is_(True),
                EmailOTP.verified_at.is_not(None),
                EmailOTP.consumed_at.is_(None),
            )
            .order_by(EmailOTP.verified_at.desc())
            .limit(1)
            .with_for_update()
        )

        if not verification:
            raise ValueError(
                "Please verify your email before registering"
            )

        now = datetime.now(timezone.utc)
        verified_at = verification.verified_at

        if verified_at.tzinfo is None:
            verified_at = verified_at.replace(
                tzinfo=timezone.utc
            )

        if now > verified_at + timedelta(
            minutes=REGISTRATION_PROOF_MINUTES
        ):
            verification.consumed_at = now
            db.commit()
            raise ValueError(
                "Email verification expired. Please verify again."
            )

        user = User(
            full_name=full_name,
            email=email,
            password_hash=hash_password(password),
            is_email_verified=True,
        )

        db.add(user)
        db.flush()

        workspace = Workspace(
            name="My Organization",
            created_by=user.id,
            is_active=True,
        )

        db.add(workspace)
        db.flush()

        membership = WorkspaceMembership(
            user_id=user.id,
            workspace_id=workspace.id,
            role="owner",
            status="active",
            joined_at=now,
        )

        db.add(membership)

        verification.consumed_at = now

        db.commit()
        db.refresh(user)

        return user

    except ValueError:
        raise
    except IntegrityError:
        db.rollback()
        raise ValueError(
            "An account with this email already exists"
        )
    except Exception:
        db.rollback()
        raise


def authenticate_user(
    db: Session,
    email: str,
    password: str,
) -> dict:
    email = normalize_email(email)

    user = db.scalar(
        select(User).where(User.email == email)
    )

    if not user:
        raise ValueError("Invalid email or password")

    if not user.is_active:
        raise ValueError("Your account is inactive")

    if not user.is_email_verified:
        raise ValueError("Please verify your email first")

    if not verify_password(password, user.password_hash):
        raise ValueError("Invalid email or password")

    return create_auth_response(user)


def authenticate_user_with_otp(
    db: Session,
    email: str,
    otp: str,
) -> dict:
    email = normalize_email(email)

    verify_email_otp(db, email, otp, "login")

    user = db.scalar(
        select(User).where(User.email == email)
    )

    if not user or not user.is_active or not user.is_email_verified:
        raise ValueError("Unable to authenticate this account")

    return create_auth_response(user)


def reset_user_password(
    db: Session,
    email: str,
    otp: str,
    new_password: str,
) -> bool:
    email = normalize_email(email)

    if len(new_password) < 8:
        raise ValueError("Password must contain at least 8 characters")

    verify_email_otp(db, email, otp, "password_reset")

    try:
        record = db.scalar(
            select(EmailOTP)
            .where(
                EmailOTP.email == email,
                EmailOTP.purpose == "password_reset",
                EmailOTP.is_used.is_(True),
                EmailOTP.verified_at.is_not(None),
                EmailOTP.consumed_at.is_(None),
            )
            .order_by(EmailOTP.verified_at.desc())
            .limit(1)
            .with_for_update()
        )

        if not record:
            raise ValueError(
                "Password reset verification is invalid or already used"
            )

        verified_at = record.verified_at

        if verified_at.tzinfo is None:
            verified_at = verified_at.replace(
                tzinfo=timezone.utc
            )

        if datetime.now(timezone.utc) > verified_at + timedelta(
            minutes=REGISTRATION_PROOF_MINUTES
        ):
            record.consumed_at = datetime.now(timezone.utc)
            db.commit()
            raise ValueError(
                "Password reset verification expired. Request a new OTP."
            )

        user = db.scalar(
            select(User).where(User.email == email)
        )

        if not user or not user.is_active:
            raise ValueError("Unable to reset this account's password")

        user.password_hash = hash_password(new_password)
        record.consumed_at = datetime.now(timezone.utc)

        db.commit()

        return True

    except ValueError:
        raise
    except Exception:
        db.rollback()
        raise
