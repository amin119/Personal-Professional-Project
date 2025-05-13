from app.models import Job, JobRead, JobCreate, JobUpdate
from fastapi import APIRouter, HTTPException, Query
from app.api.deps import SessionDep
import uuid
from sqlmodel import select  # Removed selectinload from here
from sqlalchemy.orm import selectinload  # Added selectinload import from sqlalchemy.orm
from datetime import datetime


router = APIRouter(prefix="/job", tags=["job"])


@router.get("/{id}", response_model=JobRead)
def read_job_by_id(
    id: uuid.UUID,
    session: SessionDep
):
    """
    Get job by ID.
    """
    job = session.get(Job, id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job


@router.get("/", response_model=list[JobRead])
def read_jobs(
    *,
    session: SessionDep,
    skip: int = 0,
    limit: int = 100,
    is_active: bool | None = Query(default=None, description="Filter by active status. If not provided, returns all jobs (active and inactive). Provide true or false.")
):
    """
    Get all jobs.
    """
    statement = select(Job).options(selectinload(Job.candidates))  # Eagerly load candidates
    if is_active is not None:
        statement = statement.where(Job.is_active == is_active)
    
    statement = statement.offset(skip).limit(limit)
    jobs = session.exec(statement).all()
    print(f"Jobs: {jobs}")
    return jobs


@router.post('/', response_model=JobRead)
def create_job(
    *, session: SessionDep, job_in: JobCreate
):
    """
    Create new job.
    """
    job = Job.model_validate(job_in)
    session.add(job)
    session.commit()
    session.refresh(job)
    return job


@router.put("/{id}", response_model=JobRead)
def update_job(
    *, session: SessionDep, id: uuid.UUID,
      job_in: JobUpdate
):
    """
    Update an existing job.
    """
    job = session.get(Job, id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    update_data = job_in.model_dump(exclude_unset=True)
    
    if not update_data:
        pass

    job.sqlmodel_update(update_data)
    job.updated_at = datetime.utcnow()
    
    session.add(job)
    session.commit()
    session.refresh(job)
    return job


@router.delete("/{id}")
def delete_job(
    *, session: SessionDep, id: uuid.UUID
):
    """
    Delete a job.
    """
    job = session.get(Job, id)
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    session.delete(job)
    session.commit()
    return {"ok": True}

