from datetime import datetime
from typing import Optional
import uuid

from pydantic import EmailStr
from sqlmodel import UUID, Field, Relationship, SQLModel, String


# Shared properties
class UserBase(SQLModel):
    email: EmailStr = Field(unique=True, index=True, max_length=255)
    is_active: bool = True
    is_superuser: bool = False
    full_name: str | None = Field(default=None, max_length=255)


# Properties to receive via API on creation
class UserCreate(UserBase):
    password: str = Field(min_length=8, max_length=40)


class UserRegister(SQLModel):
    email: EmailStr = Field(max_length=255)
    password: str = Field(min_length=8, max_length=40)
    full_name: str | None = Field(default=None, max_length=255)


# Properties to receive via API on update, all are optional
class UserUpdate(UserBase):
    email: EmailStr | None = Field(default=None, max_length=255)  # type: ignore
    password: str | None = Field(default=None, min_length=8, max_length=40)


class UserUpdateMe(SQLModel):
    full_name: str | None = Field(default=None, max_length=255)
    email: EmailStr | None = Field(default=None, max_length=255)


class UpdatePassword(SQLModel):
    current_password: str = Field(min_length=8, max_length=40)
    new_password: str = Field(min_length=8, max_length=40)


# Database model, database table inferred from class name
class User(UserBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    hashed_password: str
    items: list["Item"] = Relationship(back_populates="owner", cascade_delete=True)


# Properties to return via API, id is always required
class UserPublic(UserBase):
    id: uuid.UUID


class UsersPublic(SQLModel):
    data: list[UserPublic]
    count: int


# Shared properties
class ItemBase(SQLModel):
    title: str = Field(min_length=1, max_length=255)
    description: str | None = Field(default=None, max_length=255)


# Properties to receive on item creation
class ItemCreate(ItemBase):
    pass


# Properties to receive on item update
class ItemUpdate(ItemBase):
    title: str | None = Field(default=None, min_length=1, max_length=255)  # type: ignore


# Database model, database table inferred from class name
class Item(ItemBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    owner_id: uuid.UUID = Field(
        foreign_key="user.id", nullable=False, ondelete="CASCADE"
    )
    owner: User | None = Relationship(back_populates="items")


# Properties to return via API, id is always required
class ItemPublic(ItemBase):
    id: uuid.UUID
    owner_id: uuid.UUID


class ItemsPublic(SQLModel):
    data: list[ItemPublic]
    count: int


# Generic message
class Message(SQLModel):
    message: str


# JSON payload containing access token
class Token(SQLModel):
    access_token: str
    token_type: str = "bearer"


# Contents of JWT token
class TokenPayload(SQLModel):
    sub: str | None = None


class NewPassword(SQLModel):
    token: str
    new_password: str = Field(min_length=8, max_length=40)


###############Model Candidate##########""""""


class CandidateBase(SQLModel):
    name: str = Field(max_length=255)
    email: str = Field(max_length=255, unique=True, index=True)
    phone_number: str = Field(max_length=30)


class Candidate(CandidateBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    resumes: list["Resume"] = Relationship(back_populates="candidate")
    job_id: uuid.UUID = Field(foreign_key="job.id", nullable=False)
    job: Optional["Job"] = Relationship(back_populates="candidates")
    applied_at: datetime = Field(default_factory=datetime.now)

class Candidates(SQLModel):
    data: list[Candidate]
    count: int

class CandidateCreate(CandidateBase):
    pass


class CandidateRead(CandidateBase):
    id: uuid.UUID
class CandidateReadFromJob(CandidateBase):
    job_id: uuid.UUID

class CandidateUpdate(SQLModel):
    name: str = Field(default=None, max_length=255)
    email: str = Field(default=None, max_length=255)
    phone_number: str = Field(default=None, max_length=30)


##############Model Resume#######################

class ResumeBase(SQLModel):
    file_type: str = Field(max_length=50)
    file_path: str = Field(default=None, max_length=255)
    upload_date: datetime = Field(default_factory=datetime.now)


class Resume(ResumeBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    candidate_id: uuid.UUID = Field(foreign_key="candidate.id",ondelete="CASCADE")
    candidate: Optional["Candidate"] = Relationship(back_populates="resumes")


class ResumeCreate(ResumeBase):
    candidate_id: uuid.UUID


class ResumeRead(ResumeBase):
    id: uuid.UUID
    candidate_id: uuid.UUID

############ Model Job #######################
class JobBase(SQLModel):
    title: str = Field(max_length=255)
    description: str = Field(default=None, max_length=255)
    location: str = Field(default=None, max_length=255)
    company_name: str = Field(default=None, max_length=255)
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)
    is_active: bool = Field(default=True)
    application_deadline: datetime = Field(default=None)
class Job(JobBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    candidates: list["Candidate"] = Relationship(back_populates="job")

class JobCreate(JobBase):
    pass
class JobRead(JobBase):
    id: uuid.UUID
    candidates: list[uuid.UUID] = Field(default=None)
class JobUpdate(SQLModel):
    title: str = Field(default=None, max_length=255)
    description: str = Field(default=None, max_length=255)
    location: str = Field(default=None, max_length=255)
    company_name: str = Field(default=None, max_length=255)
    created_at: datetime = Field(default=None)
    updated_at: datetime = Field(default=None)
    is_active: bool = Field(default=True)
    application_deadline: datetime = Field(default=None)
class JobDelete(SQLModel):
    id: uuid.UUID = Field(default=None, primary_key=True)