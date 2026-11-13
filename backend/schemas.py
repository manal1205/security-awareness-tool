
from datetime import date
from typing import Literal

from pydantic import (
    BaseModel,
    EmailStr,
    Field,
    ConfigDict,
    field_validator,
)

Position = Literal[
    "employee",
    "manager",
    "team_leader",
    "it_security",
    "student",
    "other",
]


class UserCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    password: str = Field(min_length=12, max_length=128)

    professional_position: Position = "employee"
    date_of_birth: date | None = None
    phone_number: str | None = Field(default=None, max_length=25)

    @field_validator("date_of_birth")
    @classmethod
    def validate_birth_date(cls, value):
        if value is not None and value > date.today():
            raise ValueError("Date of birth cannot be in the future")
        return value

    @field_validator("phone_number")
    @classmethod
    def validate_phone(cls, value):
        if value is None:
            return None

        cleaned = value.strip()

        if not cleaned:
            return None

        if not all(
            character.isdigit() or character in " +()-"
            for character in cleaned
        ):
            raise ValueError("Phone number contains invalid characters")

        return cleaned


class UserResponse(BaseModel):
    id: int
    full_name: str
    email: EmailStr
    role: str
    professional_position: str | None = None
    date_of_birth: str | None = None
    phone_number: str | None = None

    model_config = ConfigDict(from_attributes=True)


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class UserProfileUpdate(BaseModel):
    full_name: str | None = Field(
        default=None,
        min_length=2,
        max_length=100,
    )

    professional_position: Position | None = None
    date_of_birth: date | None = None
    phone_number: str | None = Field(
        default=None,
        max_length=25,
    )

    @field_validator("date_of_birth")
    @classmethod
    def validate_birth_date(cls, value):
        if value is not None and value > date.today():
            raise ValueError("Date of birth cannot be in the future")
        return value

    @field_validator("phone_number")
    @classmethod
    def validate_phone(cls, value):
        if value is None:
            return None

        cleaned = value.strip()

        if not cleaned:
            return None

        if not all(
            character.isdigit() or character in " +()-"
            for character in cleaned
        ):
            raise ValueError("Phone number contains invalid characters")

        return cleaned
    # ==========================================
# ADMIN - USER INVITATION
# ==========================================

class AdminUserInvite(BaseModel):
    full_name: str = Field(min_length=2, max_length=100)
    email: EmailStr
    professional_position: Position = "employee"


# ==========================================
# USER - ACTIVATE INVITATION
# ==========================================

class ActivateInvitation(BaseModel):
    token: str = Field(min_length=1)
    full_name: str = Field(min_length=2, max_length=100)
    password: str = Field(min_length=12, max_length=128)
