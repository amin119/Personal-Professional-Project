from datetime import datetime, timedelta
import json
import os
import random
import sys
from typing import List
import uuid
from faker import Faker
from sqlmodel import Session, select

from app.core.db import engine
from app.models import Candidate, Job, Interview, User, InterviewMode, InterviewStatus, InterviewType, ApplicationStatus
from app.core.security import get_password_hash

fake = Faker()

# --- Helper: Delete All Data ---
def delete_all_data(session: Session):
    """Deletes all data from Interview, Candidate, Job, and User tables."""
    print("Deleting existing data...")

    # Delete in order to respect foreign key constraints
    # Interviews depend on Candidates
    session.exec(select(Interview)).all() # Ensure objects are loaded if needed by ORM for delete
    session.query(Interview).delete()
    print("Deleted all Interviews.")

    # Candidates depend on Jobs
    session.exec(select(Candidate)).all()
    session.query(Candidate).delete()
    print("Deleted all Candidates.")

    # Jobs can be deleted after Candidates
    session.exec(select(Job)).all()
    session.query(Job).delete()
    print("Deleted all Jobs.")

    # Users (assuming Items are handled by cascade or not seeded here directly affecting these)
    # If User has other dependencies that are seeded, they should be deleted first.
    # For now, assuming Items are the main one and cascade_delete=True handles them.
    session.exec(select(User)).all()
    session.query(User).delete()
    print("Deleted all Users.")

    session.commit()
    print("All existing data deleted.")

# --- User Seeding ---
def seed_users(session: Session, n: int = 5):
    superUser = User(
        is_superuser=True,
        email=os.getenv("FIRST_SUPERUSER"),
        hashed_password=get_password_hash(os.getenv("FIRST_SUPERUSER_PASSWORD", "password123")),
    )
    session.add(superUser)
    session.commit()
    """Seeds non-superuser users into the database."""
    users = []
    for _ in range(n):
        full_name = fake.name()
        email = fake.unique.email()
        password = "password123"  # Default password for seeded users
        hashed_password = get_password_hash(password)
        user = User(
            id=uuid.uuid4(),
            full_name=full_name,
            email=email,
            hashed_password=hashed_password,
            is_active=True,
            is_superuser=False
        )
        session.add(user)
        users.append(user)
    session.commit()
    for user in users:
        session.refresh(user)
    print(f"{n} fake users inserted.")
    return users

# --- Job Seeding ---
def seed_jobs(session: Session, n: int = 10):
    """Seeds jobs into the database."""
    jobs = []
    for _ in range(n):
        job = Job(
            id=uuid.uuid4(),
            title=fake.job(),
            description=fake.text(max_nb_chars=200),
            location=fake.city(),
            company_name=fake.company(),
            is_active=random.choice([True, False]),
            application_deadline=datetime.now() + timedelta(days=random.randint(10, 60))
        )
        session.add(job)
        jobs.append(job)
    session.commit()
    for job_instance in jobs:
        session.refresh(job_instance)
    print(f"{n} fake jobs inserted.")
    return jobs

# --- Candidate Seeding ---
def seed_candidates(session: Session, jobs: List[Job], n_per_job: int = 5):
    """Seeds candidates for each job."""
    candidates = []
    if not jobs:
        print("No jobs provided to seed candidates for. Skipping candidate seeding.")
        return candidates

    for job in jobs:
        for i in range(n_per_job):
            candidate_name = fake.name()
            candidate = Candidate(
                id=uuid.uuid4(),
                name=candidate_name,
                email=fake.unique.email(),
                phone_number=fake.phone_number(),
                resumes=generate_fake_resume_path(candidate_name, i, job.title),
                job_id=job.id,
                status=random.choice(list(ApplicationStatus))
            )
            session.add(candidate)
            candidates.append(candidate)
    session.commit()
    for candidate_instance in candidates:
        session.refresh(candidate_instance)
    print(f"{len(candidates)} fake candidates inserted.")
    return candidates

# --- Interview Seeding ---
def seed_interviews(session: Session, candidates: List[Candidate], n_per_candidate: int = 1):
    """Seeds interviews for each candidate."""
    interviews = []
    if not candidates:
        print("No candidates provided to seed interviews for. Skipping interview seeding.")
        return interviews

    for candidate in candidates:
        for _ in range(random.randint(0, n_per_candidate)):
            scheduled_date = datetime.now() + timedelta(days=random.randint(1, 30), hours=random.randint(9, 17))
            interview = Interview(
                id=uuid.uuid4(),
                candidate_id=candidate.id,
                location=fake.random_element(elements=(fake.city(), "Online")),
                interview_mode=random.choice(list(InterviewMode)),
                interview_type=random.choice(list(InterviewType)),
                interview_status=random.choice(list(InterviewStatus)),
                interview_round=random.randint(1, 3),
                notes=fake.sentence(),
                invitation_sent=random.choice([True, False]),
                scheduled_date=scheduled_date,
                duration=random.choice([30, 45, 60]),
                is_approved=random.choice([True, False, None])
            )
            if interview.interview_mode == InterviewMode.ONLINE:
                interview.zoom_meeting_id = fake.bothify(text="##########")
                interview.zoom_join_url = fake.url()
                interview.zoom_start_url = fake.url()

            session.add(interview)
            interviews.append(interview)
    session.commit()
    for interview_instance in interviews:
        session.refresh(interview_instance)
    print(f"{len(interviews)} fake interviews inserted.")
    return interviews

# --- Helper: Generate Fake Resume Path ---
def generate_fake_resume_path(candidate_name: str, index: int, job_title: str) -> str:
    """
    Generates a fictitious file path for each candidate's resume.
    The file name will be based on the candidate's name, job title, and an index.
    """
    folder_path = os.path.join("backend", "scripts", "fake_resumes")
    os.makedirs(folder_path, exist_ok=True)

    safe_candidate_name = "".join(c if c.isalnum() else "_" for c in candidate_name)
    safe_job_title = "".join(c if c.isalnum() else "_" for c in job_title)

    filename = f"{safe_candidate_name}_resume_{safe_job_title}_{index}.pdf"
    file_path = os.path.join(folder_path, filename)

    with open(file_path, "w") as f:
        f.write(f"This is a dummy resume for {candidate_name} for the position of {job_title}.")

    return file_path

if __name__ == "__main__":
    print("Starting database seeding...")
    with Session(engine) as session:
        # Delete all existing data first
        delete_all_data(session)

        # Seed Users
        # It's good practice to seed users first if other entities might reference them,
        # though in this specific setup, jobs/candidates/interviews don't directly reference users.
        seeded_users = seed_users(session, n=5) # You can adjust the number

        seeded_jobs = seed_jobs(session, n=15)

        if seeded_jobs:
            seeded_candidates = seed_candidates(session, jobs=seeded_jobs, n_per_job=random.randint(2, 7))

            if seeded_candidates:
                seeded_interviews = seed_interviews(session, candidates=seeded_candidates, n_per_candidate=2)
        else:
            print("No jobs were seeded, so skipping candidate and interview seeding.")

    print("Database seeding completed.")