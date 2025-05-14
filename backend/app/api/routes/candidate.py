from typing import List
import uuid
from app.api.deps import CurrentUser, SessionDep
from app.models import Candidate, CandidateBase, CandidateCreate, CandidateRead, CandidateUpdate, Candidates, Message
from fastapi import APIRouter, HTTPException
from sqlmodel import func, select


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
