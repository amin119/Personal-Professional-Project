

import stat
from typing import List
import uuid
from app.api.deps import SessionDep
from app.models import Candidate, Resume, ResumeBase, ResumeCreate, ResumeRead
from fastapi import APIRouter, HTTPException
from sqlmodel import select

router = APIRouter(prefix="/resume", tags=["resumes"])


@router.get("/", response_model=List[ResumeRead])
def read_resumes(session: SessionDep, skip: int = 0, limit: int = 100):
    resumes = session.exec(select(Resume).offset(skip).limit(limit)).all()
    return resumes

@router.get("/{id}", response_model=ResumeRead)
def read_resume(session: SessionDep, id: uuid.UUID):
    resume = session.get(Resume, id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    return resume

@router.get("/by-candidate/{candidate_id}", response_model=List[ResumeRead])
def read_resumes_by_candidate(candidate_id: uuid.UUID, session: SessionDep):
    resumes = session.exec(select(Resume).where(Resume.candidate_id == candidate_id)).all()
    if not resumes:
        raise HTTPException(status_code=404, detail="No resumes found for this candidate")
    return resumes

@router.post("/", response_model=ResumeRead)
def create_resume(resume_in: ResumeCreate, session: SessionDep):
    candidate = session.get(Candidate, resume_in.candidate_id)
    if not candidate:
        raise HTTPException(
            status_code=404,
            detail=f"Candidate with id {resume_in.candidate_id} not found"
        )
    resume = Resume.model_validate(resume_in)
    session.add(resume)
    session.commit()
    session.refresh(resume)
    return resume

@router.put("/{id}", response_model=ResumeRead)
def update_resume(id: uuid.UUID, resume_in: ResumeBase, session: SessionDep):
    resume = session.get(Resume, id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    update_data = resume_in.model_dump(exclude_unset=True)
    resume.sqlmodel_update(update_data)
    session.add(resume)
    session.commit()
    session.refresh(resume)
    return resume

@router.delete("/{id}")
def delete_resume(id: uuid.UUID, session: SessionDep):
    resume = session.get(Resume, id)
    if not resume:
        raise HTTPException(status_code=404, detail="Resume not found")
    
    session.delete(resume)
    session.commit()
    return {"message": "Resume deleted successfully"}
