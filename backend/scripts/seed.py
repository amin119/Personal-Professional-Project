from datetime import datetime
import json
import os
import random
import sys
from typing import List
import uuid
from faker import *
from sqlmodel import UUID, Session
from app.core.db import engine 
from app.models import Candidate, Resume

fake = Faker()  

def seed_candidates(n: int = 10):
    with Session(engine) as session:
        for _ in range(n):
            candidate = Candidate(
                id=uuid.uuid4(),
                name=fake.name(),
                email=fake.unique.email(),
                phone_number=fake.phone_number()
            )
            session.add(candidate)
        session.commit()
    print(f"{n} fake candidates inserted.")

def generate_fake_resume_path(candidate_name: str, index: int) -> str:
    """
    Génère un chemin de fichier fictif pour chaque CV d'un candidat.
    Le nom du fichier sera basé sur le nom du candidat et un index.
    """
    folder_path = "resumes"  # Dossier où seront stockés les "résumés"
    os.makedirs(folder_path, exist_ok=True)

    # Nom du fichier basé sur le nom du candidat
    filename = f"{candidate_name.replace(' ', '_')}_resume_{index}.pdf"
    file_path = os.path.join(folder_path, filename)

    return file_path

def seed_resumes(candidate_data: List[dict], n: int = 2):
    """
    Crée des CVs fictifs pour chaque candidat et les ajoute dans la table Resume.
    """
    # Utilisation du contexte "with" pour gérer la session
    with Session(engine) as session:
        for candidate in candidate_data:
            candidate_id = candidate["id"]
            candidate_name = candidate["name"]

            for i in range(1, n + 1):  # Par défaut, 2 CVs par candidat
                file_path = generate_fake_resume_path(candidate_name, i)
                resume = Resume(
                    id=uuid.uuid4(),
                    file_type="pdf",
                    file_path=file_path,
                    upload_date=datetime.now(),
                    candidate_id=uuid.UUID(candidate_id)
                )
                session.add(resume)  # Ajoute le résumé à la session

        session.commit()  # Effectue les modifications dans la base de données

    print(f"{n * len(candidate_data)} fake resumes inserted.")

def load_candidates_from_json(file_path: str) -> List[dict]:
    """
    Charge les données des candidats depuis un fichier JSON.
    """
    try:
        with open(file_path, "r") as file:
            candidate_data = json.load(file)
        return candidate_data
    except Exception as e:
        print(f"Erreur lors du chargement de {file_path} : {e}")
        return []
def get_all_candidates_from_db() -> List[Candidate]:
    """
    Récupère tous les candidats existants depuis la base de données.
    """
    with Session(engine) as session:
        return session.query(Candidate).all()


if __name__ == "__main__":
    seed_candidates()
""""""""""if __name__ == "__main__":
    # Charge les candidats depuis la base de données au lieu du fichier JSON
    candidates = get_all_candidates_from_db()

    if candidates:
        # Transforme les objets ORM en dictionnaires simplifiés pour seed_resumes
        candidate_data = [{"id": str(c.id), "name": c.name} for c in candidates]
        seed_resumes(candidate_data)
        print("Resumes have been successfully seeded.")
    else:
        print("No candidates found in the database.")"""""""""