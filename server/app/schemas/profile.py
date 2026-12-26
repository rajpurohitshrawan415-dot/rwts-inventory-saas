
from uuid import UUID

from pydantic import (
    BaseModel,
    EmailStr,
    Field,
    ConfigDict,
    field_validator,
)


class ProfileUpdate(BaseModel):
    full_name: str = Field(min_length=2, max_length=150)

    @field_validator("full_name")
    @classmethod
    def validate_name(cls, value):
        value = value.strip()

        if len(value) < 2:
            raise ValueError("Name must contain at least 2 characters")

        return value


class ProfileResponse(BaseModel):
    id: UUID
    full_name: str
    email: EmailStr
    is_email_verified: bool

    model_config = ConfigDict(from_attributes=True)


class WorkspaceCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value):
        value = value.strip()

        if len(value) < 2:
            raise ValueError(
                "Workspace name must contain at least 2 characters"
            )

        return value


class WorkspaceUpdate(BaseModel):
    name: str = Field(min_length=2, max_length=150)

    @field_validator("name")
    @classmethod
    def validate_name(cls, value):
        value = value.strip()

        if len(value) < 2:
            raise ValueError(
                "Workspace name must contain at least 2 characters"
            )

        return value


class WorkspaceResponse(BaseModel):
    id: UUID
    name: str

    model_config = ConfigDict(from_attributes=True)
