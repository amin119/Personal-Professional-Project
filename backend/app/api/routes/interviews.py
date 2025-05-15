from typing import Optional
from app.core.config import Settings
from app.services.zoom_service import  ZoomService
from app.utils import generate_interview_cancelled_email, generate_interview_rescheduled_email, generate_interview_scheduled_email, get_next_round, send_email
from fastapi import APIRouter, Body, Depends, HTTPException, logger
from requests import session
from sqlmodel import Session, func, select
from app.api.deps import CurrentUser, SessionDep, get_db
from app.models import  Interview, InterviewCreate, InterviewMode, InterviewRead, InterviewUpdate, InterviewStatus, Candidate, Message, User
import uuid
from datetime import datetime, timedelta
from dotenv import load_dotenv
import os
load_dotenv()
router = APIRouter(prefix="/interviews", tags=["interviews"])

@router.post("/schedule")
def schedule_interview(interview_data: InterviewCreate, db: Session = Depends(get_db)):
    candidate = db.get(Candidate, interview_data.candidate_id)
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")

    interview = Interview.model_validate(interview_data)
    
    interview.hr_id = CurrentUser.id  # Automatically assign current user as HR

    if interview_data.notes is None:
        interview.notes = None
    
    interview.interview_round = get_next_round(interview_data.candidate_id, db)
    interview.interview_status = InterviewStatus.SCHEDULED
    


    # Check interview mode
    if interview_data.interview_mode == InterviewMode.ONLINE:
        try:
            zoom = ZoomService(
                client_id=os.getenv("ZOOM_CLIENT_ID"),
                client_secret=os.getenv("ZOOM_CLIENT_SECRET"),
                account_id=os.getenv("ZOOM_ACCOUNT_ID")
            )
            meeting = zoom.create_meeting(
                topic=f"Interview with {candidate.name}",
                start_time=interview_data.start_time,
                duration=interview_data.duration
            )
            interview.zoom_join_url = meeting["join_url"]
            interview.zoom_start_url = meeting["start_url"]
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Zoom error: {e}")

    db.add(interview)
    db.commit()
    db.refresh(interview)
    return interview

@router.put("/{interview_id}/reschedule")
def reschedule_interview(
    interview_id: uuid.UUID,
    interview_data: InterviewUpdate,
    db: Session = Depends(get_db)
):
    interview = db.get(Interview, interview_id)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")

    # Use model_dump instead of dict
    update_fields = interview_data.model_dump(exclude_unset=True)

    for field, value in update_fields.items():
        setattr(interview, field, value)

    if update_fields.get("interview_mode") == InterviewMode.IN_PERSON:
        interview.zoom_join_url = None
        interview.zoom_start_url = None
    elif update_fields.get("interview_mode") == InterviewMode.ONLINE:
        try:
            zoom = ZoomService(
                client_id=os.getenv("ZOOM_CLIENT_ID"),
                client_secret=os.getenv("ZOOM_CLIENT_SECRET"),
                account_id=os.getenv("ZOOM_ACCOUNT_ID")
            )
            meeting = zoom.create_meeting(
                topic=f"Rescheduled Interview with {interview.candidate_id}",
                start_time=interview.start_time,
                duration=interview.duration
            )
            interview.zoom_join_url = meeting["join_url"]
            interview.zoom_start_url = meeting["start_url"]
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Zoom error: {e}")

    interview.interview_status = InterviewStatus.RESCHEDULED

    db.commit()
    db.refresh(interview)
    return interview

@router.delete("/cancel/{interview_id}")
def cancel_interview(interview_id: uuid.UUID, db: Session = Depends(get_db)):
    interview = db.get(Interview, interview_id)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")

    interview.interview_status = InterviewStatus.CANCELLED
    interview.updated_at = datetime.now()
    db.add(interview)
    db.commit()
    return {"message": "Interview cancelled successfully"}

@router.get("/test-zoom")
async def test_zoom():
    try:
        zoom = ZoomService(
            client_id=os.getenv("ZOOM_CLIENT_ID"),
            client_secret=os.getenv("ZOOM_CLIENT_SECRET"),
            account_id= os.getenv("ZOOM_ACCOUNT_ID")
        )

        meeting = zoom.create_meeting(
            topic="Test Meeting",
            start_time=datetime.utcnow() + timedelta(hours=1),
            duration=30
        )

        return {
            "status": "success",
            "meeting_id": meeting["id"],
            "join_url": meeting["join_url"]
        }

    except Exception as e:
        return {
            "status": "failed",
            "error": str(e)
        }
               
@router.put("/approve-interview/{interview_id}")
def approve_interview_status(
    interview_id: uuid.UUID,
    session: SessionDep,
    current_user: CurrentUser
):
    interview = session.get(Interview, interview_id)
    if not Interview:
        raise HTTPException(status_code=404, detail="interview not found")

    if interview.interview_status != InterviewStatus.SCHEDULED and interview.interview_status != InterviewStatus.RESCHEDULED and interview.interview_status != InterviewStatus.CANCELLED:
        raise HTTPException(status_code=400, detail="interview  must be scheduled first.")

    interview.is_approved = True
    session.add(interview)
    session.commit()

    return Message(message=" interview  has been approved.")

@router.post("/send-interview-email/{interview_id}")
def send_interview_email(interview_id: uuid.UUID, db: Session = Depends(get_db)):
    
    statement = select(Interview).where(Interview.id == interview_id)
    result = db.exec(statement)
    interview = result.one_or_none()

    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    
    candidate = db.get(Candidate, interview.candidate_id)
    
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    if not interview.is_approved:
        raise HTTPException(status_code=400, detail="Hr director has not approved the interview yet.")
    
    email_data = None

    if interview.interview_status == InterviewStatus.SCHEDULED:
        email_data = generate_interview_scheduled_email(
            email_to=candidate.email,
            candidate_name=candidate.name,
            interview=interview
        )
    elif interview.interview_status == InterviewStatus.CANCELLED:
        email_data = generate_interview_cancelled_email(
            email_to=candidate.email,
            candidate_name=candidate.name,
            interview=interview
        )
        
    elif interview.interview_status == InterviewStatus.RESCHEDULED:
         email_data = generate_interview_rescheduled_email(
             email_to=candidate.email,
             candidate=candidate,
             interview=interview
         )

    if email_data:
        send_email(
            email_to=candidate.email,
            subject=email_data.subject,
            html_content=email_data.html_content,
        )
        
        # Update email_sent status
        candidate.email_sent = True
        db.add(candidate)
        db.commit()
        return {"message": "Email sent successfully"}

    raise HTTPException(status_code=400, detail="Invalid status or email data could not be generated.")

@router.patch("/interviews/{interview_id}", response_model=Interview)
async def update_interview(
    *,
    session: SessionDep,
    interview_id: uuid.UUID,
    updates: InterviewUpdate
):
    """
    Flexible update (status and/or notes).
    """
    interview = session.get(Interview, interview_id)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    
    if updates.interview_status:
        interview.interview_status = updates.interview_status
    if updates.notes is not None:  # Explicit None check
        interview.notes = updates.notes
    
    session.commit()
    session.refresh(interview)
    return interview

@router.patch("/interviews/{interview_id}/notes", response_model=Interview)
async def update_interview_notes(
    *,
    session: SessionDep,
    interview_id: uuid.UUID,
    notes: str = Body(..., embed=True)  # Require notes in request body
):
    """
    Add/update interview notes (does not change status).
    """
    interview = session.get(Interview, interview_id)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    
    interview.notes = notes
    session.commit()
    session.refresh(interview)
    return interview

@router.patch("/interviews/{interview_id}/complete", response_model=Interview)
async def mark_interview_completed(
    *,
    session: SessionDep,
    interview_id: uuid.UUID
):
    """
    Mark an interview as COMPLETED (status-only update).
    """
    interview = session.get(Interview, interview_id)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    
    # Validate current status
    if interview.interview_status == InterviewStatus.COMPLETED:
        raise HTTPException(
            status_code=400,
            detail="Interview is already completed"
        )
    
    interview.interview_status = InterviewStatus.COMPLETED
    session.commit()
    session.refresh(interview)
    return interview        

# Get all upcoming interviews (default view)
@router.get("/upcoming", response_model=list[InterviewRead])
def get_upcoming_interviews(
    session: SessionDep,
    current_user: CurrentUser,
    hr_id: Optional[uuid.UUID] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None
):
    """
    Get all non-cancelled upcoming interviews
    Optional filters:
    - hr_id: Filter by HR interviewer
    - start_date: Only show interviews after this date
    - end_date: Only show interviews before this date
    """
    now = datetime.now()
    query = select(Interview).where(
        Interview.interview_status != InterviewStatus.CANCELLED,
        Interview.scheduled_date >= now
    )
    
    if hr_id:
        query = query.where(Interview.hr_id == hr_id)
    
    if start_date:
        query = query.where(Interview.scheduled_date >= start_date)
    if end_date:
        query = query.where(Interview.scheduled_date <= end_date)
    
    return session.exec(query.order_by(Interview.scheduled_date)).all()

# Get past interviews
@router.get("/past", response_model=list[InterviewRead])
def get_past_interviews(
    session: SessionDep,
    current_user: CurrentUser,
    hr_id: Optional[uuid.UUID] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None
):
    """
    Get all completed past interviews
    Optional filters:
    - hr_id: Filter by HR interviewer
    - start_date: Only show interviews after this date
    - end_date: Only show interviews before this date
    """
    now = datetime.now()
    query = select(Interview).where(
        Interview.interview_status == InterviewStatus.COMPLETED,
        Interview.scheduled_date < now
    )
    
    if hr_id:
        query = query.where(Interview.hr_id == hr_id)
    
    if start_date:
        query = query.where(Interview.scheduled_date >= start_date)
    if end_date:
        query = query.where(Interview.scheduled_date <= end_date)
    
    return session.exec(query.order_by(Interview.scheduled_date.desc())).all()

""" 
# Get interviews by HR
@router.get("/by-hr/{hr_id}", response_model=list[InterviewRead])
def get_interviews_by_hr(
    session: SessionDep,
    current_user: CurrentUser,
    hr_id: uuid.UUID,
    status: Optional[InterviewStatus] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None
):
    
    
    Get all interviews conducted by specific HR
    Optional filters:
    - status: Filter by interview status
    - start_date: Only show interviews after this date
    - end_date: Only show interviews before this date
    
    query = select(Interview).where(
        Interview.hr_id == hr_id,
        Interview.interview_status != InterviewStatus.CANCELLED
    )
    
    if status:
        query = query.where(Interview.interview_status == status)
    
    if start_date:
        query = query.where(Interview.scheduled_date >= start_date)
    if end_date:
        query = query.where(Interview.scheduled_date <= end_date)
    
    return session.exec(query.order_by(Interview.scheduled_date)).all() """


@router.get("/", response_model=list[InterviewRead])
def get_interviews(
    session: SessionDep,
    current_user: CurrentUser,
    hr_id: Optional[uuid.UUID] = None,
    status: Optional[InterviewStatus] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    include_cancelled: bool = False
):
    """
    Get all interviews with optional filters:
    - hr_id: Filter by specific HR interviewer
    - status: Filter by interview status
    - start_date/end_date: Filter by date range
    - include_cancelled: Include cancelled interviews (default: False)
    """
    # Base query
    query = select(Interview)
    
    # Apply HR filter if provided
    if hr_id:
        query = query.where(Interview.hr_id == hr_id)
    
    # Exclude cancelled interviews by default
    if not include_cancelled:
        query = query.where(Interview.interview_status != InterviewStatus.CANCELLED)
    
    # Apply status filter if provided
    if status:
        query = query.where(Interview.interview_status == status)
    
    # Apply date range filters only if scheduled_date exists
    query = query.where(Interview.scheduled_date.is_not(None))
    
    if start_date:
        query = query.where(Interview.scheduled_date >= start_date)
    if end_date:
        query = query.where(Interview.scheduled_date <= end_date)
    
    # Order by scheduled date
    query = query.order_by(Interview.scheduled_date)
    
    # Execute query
    interviews = session.exec(query).all()
    return interviews
  

@router.get("/by-date-range", response_model=list[InterviewRead])
def get_interviews_by_date_range(
    session: SessionDep,
    current_user: CurrentUser,
    start_date: datetime,
    end_date: datetime,
    hr_id: Optional[uuid.UUID] = None,
    status: Optional[InterviewStatus] = None
):
    """
    Get interviews within a specific date range
    Required:
    - start_date: Beginning of date range (inclusive)
    - end_date: End of date range (inclusive)
    Optional:
    - hr_id: Filter by HR interviewer
    - status: Filter by interview status
    """
    if start_date > end_date:
        raise HTTPException(
            status_code=400,
            detail="Start date must be before end date"
        )
    
    query = select(Interview).where(
        Interview.scheduled_date >= start_date,
        Interview.scheduled_date <= end_date,
        Interview.interview_status != InterviewStatus.CANCELLED
    )
    
    if hr_id:
        query = query.where(Interview.hr_id == hr_id)
    if status:
        query = query.where(Interview.interview_status == status)
    
    return session.exec(query.order_by(Interview.scheduled_date)).all()

@router.get("/canceled", response_model=list[InterviewRead])
def get_canceled_interviews(
    session: SessionDep,
    current_user: CurrentUser,
    hr_id: Optional[uuid.UUID] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None
):
    """
    Get all canceled interviews
    Optional filters:
    - hr_id: Filter by HR interviewer
    - start_date: Only show interviews canceled after this date
    - end_date: Only show interviews canceled before this date
    """
    query = select(Interview).where(
        Interview.interview_status == InterviewStatus.CANCELLED
    )
    
    if hr_id:
        query = query.where(Interview.hr_id == hr_id)
    
    if start_date:
        query = query.where(Interview.updated_at >= start_date)
    if end_date:
        query = query.where(Interview.updated_at <= end_date)
    
    return session.exec(query.order_by(Interview.updated_at.desc())).all()