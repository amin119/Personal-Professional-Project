from app.core.config import Settings
from app.services.zoom_service import  ZoomService
from app.utils import generate_interview_cancelled_email, generate_interview_rescheduled_email, generate_interview_scheduled_email, send_email
from fastapi import APIRouter, Depends, HTTPException, logger
from sqlmodel import Session, select
from app.api.deps import CurrentUser, SessionDep, get_db
from app.models import ApplicationStatus, Interview, InterviewCreate, InterviewMode, InterviewUpdate, InterviewStatus, Candidate, Message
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
    interview.interview_status = InterviewStatus.SCHEDULED

    try:
        zoom = ZoomService(
            client_id= os.getenv("ZOOM_CLIENT_ID"),
            client_secret= os.getenv("ZOOM_CLIENT_SECRET"),
            account_id= os.getenv("ZOOM_ACCOUNT_ID")
        )
        meeting = zoom.create_meeting(
            topic=f"Interview with {candidate.name}",
            start_time=interview_data.start_time,
            duration=interview_data.duration
           
        )
        interview.zoom_join_url = meeting["join_url"]
        interview.zoom_start_url = meeting["start_url"]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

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

    # Always update the interview time and duration
    for field, value in interview_data.model_dump(exclude_unset=True).items():
        setattr(interview, field, value)

    # Reset Zoom info if IN_PERSON, or update Zoom if ONLINE
    if interview_data.interview_mode == InterviewMode.IN_PERSON:
        interview.zoom_join_url = None
        interview.zoom_start_url = None
    elif interview_data.interview_mode == InterviewMode.ONLINE:
        try:
            zoom = ZoomService(
                client_id=os.getenv("ZOOM_CLIENT_ID"),
                client_secret=os.getenv("ZOOM_CLIENT_SECRET"),
                account_id=os.getenv("ZOOM_ACCOUNT_ID")
            )
            meeting = zoom.create_meeting(
                topic=f"Rescheduled Interview with {interview.candidate_id}",
                start_time=interview_data.start_time,
                duration=interview_data.duration
            )
            interview.zoom_join_url = meeting["join_url"]
            interview.zoom_start_url = meeting["start_url"]
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Zoom error: {e}")

    interview.interview_status = InterviewStatus.SCHEDULED
    db.commit()
    db.refresh(interview)
    return interview


# @router.put("/reschedule/{interview_id}")
# def reschedule_interview(interview_id: uuid.UUID, update_data: InterviewUpdate, db: Session = Depends(get_db)):
#     interview = db.get(Interview, interview_id)
#     if not interview:
#         raise HTTPException(status_code=404, detail="Interview not found")
    
#     for field, value in update_data.model_dump(exclude_unset=True).items():
#         setattr(interview, field, value)

#     interview.updated_at = datetime.now()
#     interview.interview_status = InterviewStatus.RESCHEDULED
#     db.add(interview)
#     db.commit()
#     return interview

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

    if interview.interview_status != InterviewStatus.SCHEDULED and interview.interview_status != InterviewStatus.RESCHEDULED:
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
    candidate = db.get(Candidate, interview.candidate_id)

    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")

    if not interview.is_approved:
        raise HTTPException(status_code=400, detail="Hr director has not approved the interview yet.")
    
    email_data = None

    if interview.status == InterviewStatus.SCHEDULED:
        email_data = generate_interview_scheduled_email(
            email_to=candidate.email,
            candidate_name=candidate.name
        )
    elif interview.status == InterviewStatus.CANCELLED:
        email_data = generate_interview_cancelled_email(
            email_to=candidate.email,
            candidate_name=candidate.name
        )
        
    elif interview.status == InterviewStatus.RESCHEDULED:
         email_data = generate_interview_rescheduled_email(
             email_to=candidate.email,
             candidate_name=candidate.name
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




        