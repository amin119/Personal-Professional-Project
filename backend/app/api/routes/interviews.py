from encodings import aliases
from typing import Annotated, Optional
from app.core.config import Settings
from app.services.zoom_service import  ZoomService
from app.utils import generate_interview_cancelled_email, generate_interview_rescheduled_email, generate_interview_scheduled_email, get_next_round, send_email
from fastapi import APIRouter, Body, Depends, HTTPException, logger
from requests import session
from sqlmodel import Session, func, select
from app.api.deps import CurrentUser, SessionDep, get_db
from app.models import  Interview, InterviewCreate, InterviewMode, InterviewRead, InterviewReschedule, InterviewUpdate, InterviewStatus, Candidate, Message, User
import uuid
from datetime import datetime, timedelta
from dotenv import load_dotenv
import os
load_dotenv()
router = APIRouter(prefix="/interviews", tags=["interviews"])

@router.post("/schedule")
def schedule_interview(interview_data: InterviewCreate, current_user: CurrentUser, db: Session = Depends(get_db)):
    """
    Schedule a new interview for a candidate.
    
    This endpoint allows HR users to schedule interviews. By default, the currently authenticated
    user will be set as the interviewing HR. Admin users can optionally specify another HR.
    
    For online interviews, automatically creates a Zoom meeting and stores the connection details.
    
    Parameters:
    - interview_data: Interview creation data (candidate_id, schedule, type, etc.)
    - db: Database session
    - current_user: Authenticated user (auto-injected)
    
    Returns:
    - The newly created interview with all details
    """
    candidate = db.get(Candidate, interview_data.candidate_id)
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")

    interview = Interview.model_validate(interview_data)
    
    # For admin users only - allow assigning other HRs
    if current_user.is_superuser and interview_data.hr_id:
        interview.hr_id = interview_data.hr_id
        # Verify HR exists
        if not db.get(User, interview_data.hr_id):
            raise HTTPException(status_code=404, detail="Specified HR user not found")
    else:
        interview.hr_id = current_user.id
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
                scheduled_date=interview_data.scheduled_date,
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

@router.patch("/{interview_id}/reschedule", response_model=InterviewRead)
def reschedule_interview(
    interview_id: uuid.UUID,
    reschedule_data: Annotated[
        InterviewReschedule,        
        Body(
            examples={
                "normal": {
                    "summary": "Standard reschedule",
                    "value": {
                        "scheduled_date": "2024-03-20T14:00:00",
                        "interview_mode": "online",
                        "location": "Main Office Room 101",
                        "duration": 60  # minutes
                    }
                },
                "online_only": {
                    "summary": "Online meeting change",
                    "value": {
                        "interview_mode": "online",
                        "duration": 45
                    }
                }
            }
        )
    ],
    session: SessionDep,
    current_user: CurrentUser
):
    """
    Reschedule interview details
    - Updates: date, mode, location, and/or duration
    - Handles Zoom meeting creation/cleanup for online meetings
    - Only allows changes by assigned HR or admin
    - Automatically sets status to RESCHEDULED when changes occur
    """
    interview = session.get(Interview, interview_id)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")

    # Authorization
    if not (current_user.is_admin or interview.hr_id == current_user.id):
        raise HTTPException(
            status_code=403,
            detail="Only assigned HR or admin can reschedule"
        )

    # Validate at least one field is being updated
    valid_fields = {"scheduled_date", "interview_mode", "location", "duration"}
    if not any(field in reschedule_data for field in valid_fields):
        raise HTTPException(
            status_code=400,
            detail=f"Must provide at least one of: {', '.join(valid_fields)}"
        )

    changes_made = False

    # Handle date change
    if "scheduled_date" in reschedule_data:
        try:
            new_date = (
                datetime.fromisoformat(reschedule_data["scheduled_date"]) 
                if isinstance(reschedule_data["scheduled_date"], str)
                else reschedule_data["scheduled_date"]
            )
            interview.scheduled_date = new_date
            changes_made = True
        except (TypeError, ValueError):
            raise HTTPException(
                status_code=400,
                detail="Invalid date format. Use ISO format (YYYY-MM-DDTHH:MM:SS)"
            )

    # Handle mode change
    if "interview_mode" in reschedule_data:
        try:
            validated_mode = InterviewMode(reschedule_data["interview_mode"])
            
            # Clear Zoom data if switching to in-person
            if validated_mode == InterviewMode.IN_PERSON and interview.interview_mode == InterviewMode.ONLINE:
                interview.zoom_join_url = None
                interview.zoom_start_url = None
            
            # Create Zoom meeting if switching to online
            elif validated_mode == InterviewMode.ONLINE:
                duration = reschedule_data.get("duration", interview.duration or 60)
                try:
                    zoom = ZoomService(
                        client_id=os.getenv("ZOOM_CLIENT_ID"),
                        client_secret=os.getenv("ZOOM_CLIENT_SECRET"),
                        account_id=os.getenv("ZOOM_ACCOUNT_ID")
                    )
                    meeting = zoom.create_meeting(
                        topic=f"Interview with {interview.candidate.full_name}",
                        scheduled_date=interview.scheduled_date,
                        duration=duration
                    )
                    interview.zoom_join_url = meeting["join_url"]
                    interview.zoom_start_url = meeting["start_url"]
                except Exception as e:
                    raise HTTPException(
                        status_code=502,
                        detail=f"Failed to create Zoom meeting: {str(e)}"
                    )
            
            interview.interview_mode = validated_mode
            changes_made = True
            
        except ValueError:
            raise HTTPException(
                status_code=400,
                detail=f"Invalid mode. Must be one of: {[e.value for e in InterviewMode]}"
            )

    # Handle location change
    if "location" in reschedule_data:
        interview.location = reschedule_data["location"]
        changes_made = True

    # Handle duration change
    if "duration" in reschedule_data:
        try:
            duration = int(reschedule_data["duration"])
            if duration <= 0:
                raise ValueError("Duration must be positive")
            interview.duration = duration
            changes_made = True
            
            # Update Zoom meeting duration if online
            if interview.interview_mode == InterviewMode.ONLINE:
                try:
                    zoom = ZoomService(
                        client_id=os.getenv("ZOOM_CLIENT_ID"),
                        client_secret=os.getenv("ZOOM_CLIENT_SECRET"),
                        account_id=os.getenv("ZOOM_ACCOUNT_ID")
                    )
                    zoom.update_meeting(
                        meeting_id=interview.zoom_meeting_id,
                        duration=duration
                    )
                except Exception as e:
                    # Log error but don't fail the request
                    logger.error(f"Failed to update Zoom duration: {str(e)}")
                    
        except (ValueError, TypeError):
            raise HTTPException(
                status_code=400,
                detail="Duration must be a positive integer (minutes)"
            )

    if changes_made:
        interview.interview_status = InterviewStatus.RESCHEDULED
        interview.updated_at = datetime.now()
        session.commit()
    
    return interview

@router.delete("/cancel/{interview_id}")
def cancel_interview(interview_id: uuid.UUID, db: Session = Depends(get_db)):
    """
    Cancel an existing interview.
    
    Only allows:
    - The HR who originally scheduled the interview
    - Users with admin privileges
    """
    interview = db.get(Interview, interview_id)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")

    # Authorization check - only original HR or admin can cancel
    if CurrentUser.id != interview.hr_id and not CurrentUser.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Only the scheduling HR or admin can cancel this interview"
        )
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
            scheduled_date=datetime.utcnow() + timedelta(hours=1),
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

    # Authorization check - only admin can approve
    if not CurrentUser.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Only the admin (HR director) can approve this interview"
        )
        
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

@router.patch("/interviews/{interview_id}/complete", response_model=Interview)
async def mark_interview_completed(
    *,
    session: SessionDep,
    interview_id: uuid.UUID
):
    """
    Mark an interview as COMPLETED (status-only update).
    
    Only allows:
    - The HR who originally scheduled the interview
    - Users with admin privileges
    """
    interview = session.get(Interview, interview_id)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    
    # Authorization check - only original HR or admin can cancel
    if CurrentUser.id != interview.hr_id and not CurrentUser.is_admin:
        raise HTTPException(
            status_code=403,
            detail="Only the scheduling HR or admin can mark this interview as completed"
        )
        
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

@router.get("/", response_model=list[InterviewRead])
def get_interviews(
    session: SessionDep,
    current_user: CurrentUser,
    hr_id: Optional[uuid.UUID] = None,
    candidate_id: Optional[uuid.UUID] = None,
    status: Optional[InterviewStatus] = None,
    start_date: Optional[datetime] = None,
    end_date: Optional[datetime] = None,
    include_cancelled: bool = False,
    upcoming_only: bool = False,
    past_only: bool = False,
    candidate_name: Optional[str] = None,
    hr_name: Optional[str] = None,
    interview_type: Optional[str] = None,
    interview_mode: Optional[str] = None
):
    """
    Get interviews with filters:
    - For admin/HR: all interviews
    - For candidates: all interviews (internal app special case)
    
    Optional filters:
    - hr_id: Filter by HR
    - candidate_id: Filter by candidate
    - status: Filter by interview status
    - start_date/end_date: Date range filter
    - include_cancelled: Include cancelled interviews
    - upcoming_only: Only future interviews
    - past_only: Only past interviews
    - candidate_name: Filter by candidate name (partial match)
    - hr_name: Filter by HR name (partial match)
    - interview_type: Filter by interview type
    - interview_mode: Filter by interview mode
    """
    # Base query (Join with User table for name filtering)
    query = select(Interview).join(
        User, Interview.candidate_id == User.id, isouter=True
    )
    
    # HR users only see their own interviews
    if not CurrentUser.is_admin :
        query = query.where(Interview.hr_id == current_user.id)
    
    # Name filtering
    if candidate_name:
        query = query.where(User.full_name.ilike(f"%{candidate_name}%"))
    
    if hr_name:
        # Need another join for HR names
        hr_user = aliases(User)
        query = query.join(
            hr_user, Interview.hr_id == hr_user.id, isouter=True
        ).where(hr_user.full_name.ilike(f"%{hr_name}%"))
    
    
    # Status filtering
    if not include_cancelled:
        query = query.where(Interview.interview_status != InterviewStatus.CANCELLED)
    if status:
        query = query.where(Interview.interview_status == status)
    
    # Additional filters (available to all roles)
    if hr_id:
        query = query.where(Interview.hr_id == hr_id)
    if candidate_id:
        query = query.where(Interview.candidate_id == candidate_id)
    
    # Date filtering
    now = datetime.now()
    if upcoming_only:
        query = query.where(Interview.scheduled_date >= now)
    if past_only:
        query = query.where(Interview.scheduled_date < now)
    
    if start_date:
        query = query.where(Interview.scheduled_date >= start_date)
    if end_date:
        query = query.where(Interview.scheduled_date <= end_date)
    
    # Interview type and mode filtering
    if interview_type:
        query = query.where(Interview.interview_type == interview_type)
    if interview_mode:
        query = query.where(Interview.interview_mode == interview_mode)
    
    # Ensure scheduled interviews only
    query = query.where(Interview.scheduled_date.is_not(None))
    
    # Ordering
    if past_only:
        query = query.order_by(Interview.scheduled_date.desc())
    else:
        query = query.order_by(Interview.scheduled_date)
    
    return session.exec(query).all()


@router.patch("/interviews/{interview_id}/status", response_model=InterviewRead)
async def update_interview_status(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    interview_id: uuid.UUID,
    status: InterviewStatus = Body(..., embed=True),
    notes: Optional[str] = Body(None)
):
    """
    Update interview status (with optional notes)
    - Requires authentication
    - Only HR/admin can update status
    - Validates status transitions
    """
    interview = session.get(Interview, interview_id)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    
    # Authorization - only assigned HR or admin can update
    if not (current_user.is_admin or interview.hr_id == current_user.id):
        raise HTTPException(
            status_code=403,
            detail="Only assigned HR or admin can update interview status"
        )
    
    if not is_valid_status_transition(interview.interview_status, status):
        raise HTTPException(
            status_code=400,
            detail=f"Invalid status transition from {interview.interview_status} to {status}"
        )
    
    interview.interview_status = status
    if notes is not None:
        interview.notes = notes if not interview.notes else f"{interview.notes}\n{notes}"
    
    interview.updated_at = datetime.now()
    session.commit()
    return interview

@router.patch("/interviews/{interview_id}/notes", response_model=InterviewRead)
async def append_interview_notes(
    *,
    session: SessionDep,
    current_user: CurrentUser,
    interview_id: uuid.UUID,
    notes: str = Body(..., embed=True),
    append: bool = Body(True)  # Default to append mode
):
    """
    Update interview notes
    - Appends by default (can overwrite with append=False)
    - Maintains note history
    """
    interview = session.get(Interview, interview_id)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    
    # Authorization - anyone involved in interview can add notes
    if not (current_user.is_admin 
            or interview.hr_id == current_user.id
            or interview.candidate_id == current_user.id):
        raise HTTPException(
            status_code=403,
            detail="Only interview participants can add notes"
        )
    
    if append and interview.notes:
        interview.notes = f"{interview.notes}\n---\n{notes}"
    else:
        interview.notes = notes
    
    interview.updated_at = datetime.now()
    session.commit()
    return interview

def is_valid_status_transition(current_status: InterviewStatus, new_status: InterviewStatus) -> bool:
    """Validate business rules for status changes according to workflow:
    
    PENDING → SCHEDULED or CANCELLED
    SCHEDULED → RESCHEDULED, COMPLETED, or CANCELLED
    RESCHEDULED → SCHEDULED, COMPLETED, or CANCELLED
    COMPLETED → (terminal state, no further transitions)
    CANCELLED → (terminal state, no further transitions)
    """
    valid_transitions = {
        # Initial state
        InterviewStatus.PENDING: [
            InterviewStatus.SCHEDULED,
            InterviewStatus.CANCELLED
        ],
        
        # Scheduled interview can be rescheduled, completed, or cancelled
        InterviewStatus.SCHEDULED: [
            InterviewStatus.RESCHEDULED,
            InterviewStatus.COMPLETED,
            InterviewStatus.CANCELLED
        ],
        
        # Rescheduled interview goes back to scheduled, or can be completed/cancelled
        InterviewStatus.RESCHEDULED: [
            InterviewStatus.SCHEDULED,  # After setting new date
            InterviewStatus.COMPLETED,
            InterviewStatus.CANCELLED
        ],
        
        # Terminal states - no further transitions allowed
        InterviewStatus.COMPLETED: [],
        InterviewStatus.CANCELLED: []
    }
    
    # Special case: allow refreshing the same status (idempotency)
    if current_status == new_status:
        return True
    
    return new_status in valid_transitions.get(current_status, [])