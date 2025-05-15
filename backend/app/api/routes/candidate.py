from datetime import datetime
from typing import List
import uuid
from app.api.deps import CurrentUser, SessionDep
from app.models import ApplicationStatus, Candidate, CandidateBase, CandidateCreate, CandidateProgressResponse, CandidateRead, CandidateUpdate, Candidates, Interview, InterviewProgress, InterviewStatus, Message, UserPublic
from fastapi import APIRouter, HTTPException
from sqlmodel import func, select
from sqlalchemy.orm import joinedload  

router = APIRouter(prefix="/candidate", tags=["candidates"])

@router.get("/", response_model=Candidates)
def read_candidates(
    session: SessionDep,  skip: int = 0, limit: int = 100
)  : 
    query = select(Candidate).offset(skip).limit(limit)
    count_query = select(func.count()).select_from(Candidate)   

    candidates = session.exec(query).all()
    count = session.exec(count_query).one()
    return Candidates(data=candidates, count=count)


@router.get("/{id}", response_model=CandidateRead)
def read_candidate(session: SessionDep,  id: uuid.UUID) :
    """
    Get candidate by ID.
    """
    candidate = session.get(Candidate, id)
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    return candidate

@router.get("/by-name/", response_model=Candidates)
def read_candidates_by_name(name: str, session: SessionDep):
    """
    Get all candidates with the given name.
    """
    result = session.exec(
        select(Candidate).where(Candidate.name.contains(name))
    ).all()
    if not result:
        raise HTTPException(status_code=404, detail="No candidates found")
    return Candidates(data=result, count=len(result))


@router.post("/", response_model=CandidateRead)
def create_candidate(
    *, session: SessionDep, candidate_in: CandidateCreate
) :
    """
    Create new candidate.
    """
    candidate = Candidate.model_validate(candidate_in)
    session.add(candidate)
    session.commit()
    session.refresh(candidate)
    return candidate


@router.put("/{id}", response_model=Candidate)
def update_candidate(
    *,
    session: SessionDep,
    id: uuid.UUID,
    candidate_in: CandidateUpdate,
) :
    """
    Update Candidate.
    """
    candidate = session.get(Candidate, id)
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    update_dict = candidate_in.model_dump(exclude_unset=True)
    candidate.sqlmodel_update(update_dict)
    session.add(candidate)
    session.commit()
    session.refresh(candidate)
    return candidate

@router.delete("/{id}")
def delete_candidate(
    session: SessionDep, id: uuid.UUID
) :
    """
    Delete a candidate.
    """
    candidate = session.get(Candidate, id)
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    session.delete(candidate)
    session.commit()
    return Message(message="Candidate deleted successfully")

@router.get("/job/{job_id}", response_model=Candidates)
def read_candidates_by_job(
    job_id: uuid.UUID, session: SessionDep
) :
    """
    Get all candidates for a specific job.
    """
    candidates = session.exec(
        select(Candidate).where(Candidate.job_id == job_id)
    ).all()
    if not candidates:
        raise HTTPException(status_code=404, detail="No candidates found for this job")
    return Candidates(data=candidates, count=len(candidates))

@router.get("/{id}/progress", response_model=CandidateProgressResponse)
def read_candidate_progress(
    *, session: SessionDep, id: uuid.UUID
):
    """
    Get candidate's application progress including interview status with complete details.
    Returns:
    - Candidate basic info
    - Completed interviews (all details + HR info)
    - Upcoming interviews (all details + HR info)
    - Next step in the process
    """
    candidate = session.get(Candidate, id)
    if not candidate:
        raise HTTPException(status_code=404, detail="Candidate not found")
    
    # Get all interviews for this candidate with HR relationship loaded
    interviews = session.exec(
        select(Interview).where(Interview.candidate_id == id).options(joinedload(Interview.hr))
    ).all()
    
    now = datetime.now()
    completed = []
    upcoming = []
    
    for interview in interviews:
        # Skip canceled interviews
        if interview.interview_status == InterviewStatus.CANCELLED:
            continue
            
        interview_data = InterviewProgress(
            interview_mode=interview.interview_mode,
            interview_type=interview.interview_type,
            interview_round=interview.interview_round,
            status=interview.interview_status,
            scheduled_date=interview.scheduled_date,
            location=interview.location,
            notes=interview.notes,
            invitation_sent=interview.invitation_sent,
            zoom_join_url=interview.zoom_join_url,
            zoom_start_url=interview.zoom_start_url,
            start_time=interview.start_time,
            duration=interview.duration,
            is_approved=interview.is_approved,
            hr_id=interview.hr_id,
            hr=UserPublic.model_validate(interview.hr) if interview.hr else None
        )
        
        if interview.interview_status == InterviewStatus.COMPLETED:
            completed.append(interview_data)
        elif interview.scheduled_date and interview.scheduled_date > now:
            upcoming.append(interview_data)
    
    # Determine next step
    next_step = "Submit application"
    if candidate.status == ApplicationStatus.REJECTED:
        next_step = "Application rejected"
    elif candidate.status == ApplicationStatus.HIRED:
        next_step = "Hired - onboarding"
    elif not candidate.is_approved:
        next_step = "Waiting for HR Director approval"
    elif upcoming:
        next_step = f"Next: {upcoming[0].interview_type} interview (round {upcoming[0].interview_round})"
    elif completed:
        next_step = "Waiting for next interview scheduling"
    else:
        next_step = "Application under review"
    
    return CandidateProgressResponse(
        candidate_id=candidate.id,
        application_status=candidate.status,
        is_approved=candidate.is_approved,
        completed_interviews=completed,
        upcoming_interviews=upcoming,
        next_step=next_step
    )