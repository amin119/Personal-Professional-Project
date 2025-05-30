from datetime import datetime
from enum import Enum, StrEnum
from typing import List, Optional
import uuid
from pydantic import BaseModel, EmailStr, computed_field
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
    interviews: list["Interview"] = Relationship(back_populates="hr") 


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

    
#################################################Interview model#################################################
   
class ApplicationStatus(str, Enum):
    APPLIED = "applied"
    REJECTED = "rejected"
    HIRED = "hired"

class InterviewMode(str, Enum):
    IN_PERSON = "in_person"
    ONLINE = "online"
    
class InterviewStatus(str, Enum):
    PENDING = "pending"
    SCHEDULED = "scheduled"
    RESCHEDULED = "rescheduled"
    CANCELLED = "cancelled"
    COMPLETED = "completed"

class InterviewType(str, Enum):
    INITIAL = "initial"
    TECHNICAL = "technical"
    HR = "hr"
    FINAL = "final"
    OTHER = "other"   

class InterviewBase(SQLModel):
    scheduled_date: Optional[datetime]
    location: Optional[str] = None
    interview_mode: Optional[str] = Field(default=InterviewMode.IN_PERSON)
    interview_type: Optional[str] = Field(default=InterviewType.INITIAL)
    interview_status: str = Field(default=InterviewStatus.PENDING)
    interview_round: Optional[int] = Field(default=1)  # 1 for first, 2 for second, etc.
    notes: Optional[str] = None
    invitation_sent: bool = Field(default=False)
    zoom_meeting_id: Optional[str] = None  # To store Zoom meeting ID if online
    zoom_join_url: Optional[str] = None    # To store Zoom join URL
    zoom_start_url: Optional[str] = None  # For host to start meeting
    duration: Optional[int]   # minutes
    is_approved: Optional[bool] = None
    
class InterviewCreate(InterviewBase):
    candidate_id: uuid.UUID
    hr_id: uuid.UUID

class Interview(InterviewBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    candidate_id: uuid.UUID = Field(foreign_key="candidate.id", ondelete="CASCADE")
    candidate: Optional["Candidate"] = Relationship(back_populates="interviews")
    hr_id: uuid.UUID = Field(foreign_key="user.id", ondelete="CASCADE")  
    hr : Optional["User"] = Relationship(back_populates="interviews")
    created_at: datetime = Field(default_factory=datetime.now)
    updated_at: datetime = Field(default_factory=datetime.now)

class InterviewRead(InterviewBase):
    id: uuid.UUID
    scheduled_date: Optional [datetime]
    candidate_id: uuid.UUID
    candidate: Optional["CandidateRead"] = None  
    hr_id: uuid.UUID
    hr: Optional["UserPublic"] = None  
    hr_name: Optional[str] = None
    interview_type: Optional[str] = None
    interview_mode: Optional[str] = None

class InterviewUpdate(SQLModel, table=False):
    location: Optional[str] = None
    notes: Optional[str]= None 
    interview_status: Optional[str] = None
    interview_type: Optional[str] =None
    invitation_sent: Optional[bool] = None
    zoom_meeting_id: Optional[str] = None  # To store Zoom meeting ID if online
    zoom_join_url: Optional[str] = None    # To store Zoom join URL
    zoom_start_url: Optional[str] = None  # For host to start meeting
    duration: Optional[int]   # minutes
    is_approved: Optional[bool] = None
    
class InterviewReschedule(BaseModel):
    scheduled_date: Optional[datetime] = None
    interview_mode: Optional[str] = None
    location: Optional[str] = None
    duration: Optional[int] = None
    
class InterviewProgress(SQLModel):
    interview_mode: Optional [str]
    interview_type: Optional [str]
    interview_round: Optional[int]
    status: Optional [str]
    scheduled_date: Optional [datetime]
    location: Optional [str]
    notes: Optional[str] = None
    invitation_sent: Optional[bool]
    zoom_join_url: Optional[str]
    zoom_start_url: Optional[str]
    duration: Optional[int]
    is_approved: Optional[bool]
    hr_id: Optional[uuid.UUID]
    hr: Optional["UserPublic"]
  
       

###############Model Candidate##########""""""

class CandidateBase(SQLModel):
    name: str = Field(max_length=255)
    email: str = Field(max_length=255, unique=True, index=True)
    phone_number: str = Field(max_length=30)
    resume: str | None = Field(default=None, max_length=255, description="Path or URL to uploaded CV")

class Candidate(CandidateBase, table=True):
    id: uuid.UUID = Field(default_factory=uuid.uuid4, primary_key=True)
    job_id: uuid.UUID = Field(foreign_key="job.id", nullable=False)
    job: Optional["Job"] = Relationship(back_populates="candidates")
    applied_at: Optional[datetime] = Field(default_factory=datetime.now)
    status: str = Field(default=ApplicationStatus.APPLIED)
    interviews: list["Interview"] = Relationship(back_populates="candidate")  
    is_approved : bool = Field(default=False)
    email_sent : bool = Field(default=False)
    internal_comments: Optional[str] = Field(default=None, description="Notes for internal use only")
    important_info: Optional[str] = Field(default=None, description="Info to be shared with candidate")

class Candidates(SQLModel):
    data: list[Candidate]
    count: int

class CandidateCreate(CandidateBase):
    job_id: uuid.UUID = Field(foreign_key="job.id")
    resume: str | None = Field(default=None, max_length=255, description="Path or URL to uploaded CV")

class CandidateRead(CandidateBase):
    id: uuid.UUID
    status: str  # Added status
    applied_at: Optional[datetime]  
    resume: str | None = Field(default=None, max_length=255, description="Path or URL to uploaded CV")

class CandidateReadFromJob(CandidateBase):
    job_id: uuid.UUID

class CandidateUpdate(SQLModel):
    name: str = Field(default=None, max_length=255)
    email: str = Field(default=None, max_length=255)
    phone_number: str = Field(default=None, max_length=30)
    status: str | None = None
    is_approved : bool | None = None
    email_sent : bool = Field(default=False)

class CandidateProgressResponse(SQLModel):
    candidate_id: uuid.UUID
    application_status: str
    is_approved: bool
    completed_interviews: List[InterviewProgress]  
    upcoming_interviews: List[InterviewProgress]  
    next_step: str      
    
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

    # Field name 'candidates' now directly matches the ORM attribute Job.candidates.
    # Pydantic will populate this with Candidate ORM objects from job.candidates,
    # and then convert them to CandidateRead models due to the type hint.
    # It will be serialized as "candidate_details" in the JSON output.
    candidates: list["CandidateRead"] = Field(default_factory=list, alias="candidate_details")

    @computed_field(alias="candidate_ids")  # Serialized as "candidate_ids" in JSON
    @property
    def candidates_as_ids(self) -> list[uuid.UUID]:
        """Returns a list of candidate UUIDs associated with this job."""
        # This now refers to the 'candidates' field of this JobRead model.
        if not self.candidates:
            return []
        return [c.id for c in self.candidates if c and hasattr(c, 'id')]

    @computed_field  # Serialized as "applicants_count" in JSON
    @property
    def applicants_count(self) -> int:
        """Returns the number of applicants (candidates) for this job."""
        # This now refers to the 'candidates' field of this JobRead model.
        return len(self.candidates)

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
