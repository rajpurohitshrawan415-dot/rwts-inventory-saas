
from pydantic import BaseModel, EmailStr, Field, ConfigDict


class OTPRequest(BaseModel):
    email: EmailStr
    purpose: str = "registration"


class OTPVerify(BaseModel):
    email: EmailStr
    otp: str = Field(min_length=6, max_length=6)
    purpose: str = "registration"


class SetPassword(BaseModel):
    email: EmailStr
    full_name: str = Field(min_length=2, max_length=150)
    password: str = Field(min_length=8, max_length=128)


class LoginRequest(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class OTPLoginRequest(BaseModel):
    email: EmailStr
    otp: str = Field(min_length=6, max_length=6)


class PasswordResetRequest(BaseModel):
    email: EmailStr


class PasswordResetComplete(BaseModel):
    email: EmailStr
    otp: str = Field(min_length=6, max_length=6)
    new_password: str = Field(min_length=8, max_length=128)


class AuthResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user_id: str
    email: EmailStr
    full_name: str


class UserResponse(BaseModel):
    id: str
    email: EmailStr
    full_name: str
    is_email_verified: bool

    model_config = ConfigDict(from_attributes=True)
