from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


Role = Literal["owner", "admin", "manager", "member"]


class DepartmentCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    code: str = Field(min_length=1, max_length=30)
    description: str | None = Field(default=None, max_length=500)
    is_active: bool = True

    @field_validator("name")
    @classmethod
    def clean_name(cls, value):
        value = value.strip()
        if len(value) < 2:
            raise ValueError("Department name is too short")
        return value

    @field_validator("code")
    @classmethod
    def clean_code(cls, value):
        value = value.strip().upper()
        if not value:
            raise ValueError("Department code is required")
        return value

    @field_validator("description")
    @classmethod
    def clean_description(cls, value):
        return value.strip() if value else value


class DepartmentUpdate(BaseModel):
    name: str | None = Field(default=None, min_length=2, max_length=150)
    code: str | None = Field(default=None, min_length=1, max_length=30)
    description: str | None = Field(default=None, max_length=500)
    is_active: bool | None = None

    @field_validator("name")
    @classmethod
    def clean_name(cls, value):
        return value.strip() if value is not None else value

    @field_validator("code")
    @classmethod
    def clean_code(cls, value):
        return value.strip().upper() if value is not None else value


class DepartmentResponse(BaseModel):
    id: UUID
    workspace_id: UUID
    name: str
    code: str
    description: str | None
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class MemberCreate(BaseModel):
    email: EmailStr
    role: Role = "member"
    department_id: UUID | None = None


class MemberUpdate(BaseModel):
    role: Role | None = None
    department_id: UUID | None = None


class MemberStatusUpdate(BaseModel):
    status: Literal["active", "suspended"]


class MemberResponse(BaseModel):
    id: UUID
    user_id: UUID
    full_name: str
    email: EmailStr
    role: Role
    status: str
    department_id: UUID | None
    department_name: str | None
    joined_at: datetime | None
    created_at: datetime