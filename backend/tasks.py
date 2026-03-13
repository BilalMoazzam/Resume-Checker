import os
from celery import Celery
from database import SessionLocal
import models
from ai_engine import analyze_resume
import pdfplumber
import docx

redis_url = os.getenv("REDIS_URL", "redis://localhost:6379/0")

celery_app = Celery(
    "resume_worker",
    broker=redis_url,
    backend=redis_url
)

def extract_text(file_path: str, filename: str) -> str:
    text = ""
    try:
        if filename.lower().endswith('.pdf'):
            with pdfplumber.open(file_path) as pdf:
                for page in pdf.pages:
                    extracted = page.extract_text()
                    if extracted:
                        text += extracted + "\n"
        elif filename.lower().endswith('.docx'):
            doc = docx.Document(file_path)
            for para in doc.paragraphs:
                text += para.text + "\n"
        else:
            with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
                text = f.read()
    except Exception as e:
        print(f"Error extracting text from {filename}: {e}")
    return text

@celery_app.task
def process_resume_task(file_path: str, filename: str, job_id: int):
    # Process the resume in the background
    db = SessionLocal()
    try:
        job = db.query(models.Job).filter(models.Job.id == job_id).first()
        if not job:
            print(f"Job {job_id} not found.")
            return

        print(f"Extracting text from {filename}...")
        text = extract_text(file_path, filename)

        print(f"Analyzing {filename} against Job: {job.title}")
        job_desc_full = f"{job.title}\n{job.description}\n{job.required_skills}"
        analysis_result = analyze_resume(text, job_desc_full)
        
        # Determine candidate basic info naively via filenames for MVP
        name = filename.rsplit('.', 1)[0].replace('_', ' ').replace('-', ' ').title()

        candidate = models.Candidate(
            name=name,
            skills=analysis_result["skills"],
            years_of_experience=analysis_result["years_of_experience"],
            key_technologies="[]", # Mock for now
            job_roles="[]", # Mock for now
            match_score=analysis_result["match_score"],
            strengths=analysis_result["strengths"],
            weaknesses=analysis_result["weaknesses"],
            recommendation=analysis_result["recommendation"],
            resume_file_path=file_path,
            job_id=job_id
        )

        db.add(candidate)
        db.commit()
        print(f"Saved candidate {name} for Job {job_id} with score {analysis_result['match_score']}")

    except Exception as e:
        print(f"Error in process_resume_task: {e}")
    finally:
        db.close()
