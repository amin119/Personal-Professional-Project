from app.models import Job , JobRead , JobCreate
from fastapi import APIRouter, HTTPException
from app.api.deps import  SessionDep
import uuid


router = APIRouter(prefix="/job", tags=["job"])


@router.get("/{id}",response_model=Job)
def read_job_by_id(
    session: SessionDep,  skip: int = 0, limit: int = 100
) :
    """
    Get job by ID.
    """
    job = session.get(Job, id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job

@router.post('/', response_model=JobRead)
def create_job(
    *, session: SessionDep, job_in: JobCreate
) :
    """
    Create new job.
    """
    job = Job.model_validate(job_in)
    session.add(job)
    session.commit()
    session.refresh(job)
    return job
@router.put("/{id}", response_model=Job)
def update_job(
    *, session: SessionDep, id: uuid.UUID,
      job_in: JobCreate
) :
    """
    Update an existing job.
    """
    job = session.get(Job, id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    update_job = job_in.model_dump(exclude_unset=True)
    job.sqlmodel_update(update_job)
    session.add(job)
    session.commit()
    session.refresh(job)
    return job
@router.delete("/{id}")
def delete_job(
    *, session: SessionDep, id: uuid.UUID
) :
    """
    Delete a job.
    """
    job = session.get(Job, id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    session.delete(job)
    session.commit()
    return {"ok": True}

