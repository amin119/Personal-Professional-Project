from fastapi import APIRouter, Depends, HTTPException
from sqlmodel import Session, select
from app.api.deps import get_db
from app.models import Interview, InterviewCreate, InterviewUpdate, InterviewStatus, Candidate
import uuid
from datetime import datetime

router = APIRouter(prefix="/interviews", tags=["interviews"])

@router.post("/schedule")
def schedule_interview(interview_data: InterviewCreate, db: Session = Depends(get_db)):
        candidate = db.get(Candidate, interview_data.candidate_id)
        if not candidate:
            raise HTTPException(status_code=404, detail="Candidate not found")
        
        # Use model_validate instead of from_orm
        interview = Interview.model_validate(interview_data)
        interview.interview_status = InterviewStatus.SCHEDULED

        db.add(interview)
        db.commit()
        db.refresh(interview)
        return interview

@router.put("/reschedule/{interview_id}")
def reschedule_interview(interview_id: uuid.UUID, update_data: InterviewUpdate, db: Session = Depends(get_db)):
    interview = db.get(Interview, interview_id)
    if not interview:
        raise HTTPException(status_code=404, detail="Interview not found")
    
    for field, value in update_data.model_dump(exclude_unset=True).items():
        setattr(interview, field, value)

    interview.updated_at = datetime.now()
    interview.interview_status = InterviewStatus.RESCHEDULED
    db.add(interview)
    db.commit()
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








