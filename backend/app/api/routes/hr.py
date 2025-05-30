from typing import List, Optional
from app.models import ApplicationStatus, Candidate, Message, Interview, User
from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.api.deps import CurrentUser, SessionDep, get_db
import uuid
from datetime import datetime
from app.utils import (
    generate_application_hired_email,
    generate_application_rejected_email,
    send_email
)

from app.models import Candidate, ApplicationStatus
router = APIRouter(prefix="/hr", tags=["hr"])

@router.put("/update-status/{candidate_id}")
def update_candidate_status(
    candidate_id: uuid.UUID, 
    new_status: str, 
    session: SessionDep,
    current_user: CurrentUser
):
    # Get the candidate
    candidate = session.get(Candidate, candidate_id)
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")

    # Authorization check - only admin or HR who has interviewed the candidate can update
    if current_user.is_admin:
        # Admin can always update
        pass
    else:
        # Check if current user is HR who has interviewed this candidate
        has_interviewed = session.exec(
            select(Interview)
            .where(Interview.candidate_id == candidate_id)
            .where(Interview.hr_id == current_user.id)
            .limit(1)
        ).first()
        
        if not has_interviewed:
            raise HTTPException(
                status_code=403,
                detail="Only admin or HR who has interviewed this candidate can update status"
            )
            
    # Validate status
    if new_status not in ApplicationStatus.__members__.values():
        raise HTTPException(status_code=400, detail="Invalid status value.")

    # Update status
    candidate.status = new_status
    candidate.is_approved = False 
    candidate.email_sent = False
    session.add(candidate)
    session.commit()
    
    return Message(message="Candidate status approved")

@router.put("/approve-status/{candidate_id}")
def approve_candidate_status(
    candidate_id: uuid.UUID,
    session: SessionDep,
    current_user: CurrentUser
):
    
    candidate = session.get(Candidate, candidate_id)
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")

    if not candidate.status:
        raise HTTPException(status_code=400, detail="Candidate status must be set before approval.")

    if not current_user.is_superuser:
        raise HTTPException(
            status_code=403,
            detail="Only admin can approve candidate status"
        )
    candidate.is_approved = True
    session.add(candidate)
    session.commit()

    return Message(message="Candidate status has been approved.")

@router.post("/send-approval-email/{candidate_id}")
def send_approval_email(candidate_id: uuid.UUID, db: Session = Depends(get_db)):
    
    statement = select(Candidate).where(Candidate.id == candidate_id)
    result = db.exec(statement)
    candidate = result.one_or_none()
    
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")

    if not candidate.is_approved:
        raise HTTPException(status_code=400, detail="Hr director has not approved candidate status yet.")
    
    email_data = None

    if candidate.status == ApplicationStatus.HIRED:
        email_data = generate_application_hired_email(
            email_to=candidate.email,
            candidate=candidate,
        )
    elif candidate.status == ApplicationStatus.REJECTED:
        email_data = generate_application_rejected_email(
            email_to=candidate.email,
            candidate=candidate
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

@router.put("/update-internal-comments/{candidate_id}")
def update_internal_comments(
    candidate_id: uuid.UUID, 
     session: SessionDep,
    current_user: CurrentUser,
    internal_comments: Optional[str] = None 
):
    candidate = session.get(Candidate, candidate_id)
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")

    # Update internal_comments if provided
    if internal_comments is not None:
        candidate.internal_comments = internal_comments

    session.add(candidate)
    session.commit()
    
    return Message(message="Candidate internal comments updated successfully")

@router.put("/update-important-info/{candidate_id}")
def update_important_info(
    candidate_id: uuid.UUID, 
    session: SessionDep,
    current_user: CurrentUser,
    important_info: Optional[str] = None

):
    candidate = session.get(Candidate, candidate_id)
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")

    # Update important_info if provided
    if important_info is not None:
        candidate.important_info = important_info

    session.add(candidate)
    session.commit()
    
    return Message(message="Candidate important information updated successfully")


