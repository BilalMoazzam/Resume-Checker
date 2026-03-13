from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, BackgroundTasks
from sqlalchemy.orm import Session
from typing import List
import models
from schemas.jobs import JobCreate, JobResponse, CandidateResponse, BatchProcessResponse
from database import get_db
from routers.auth import get_current_user
import os
import shutil
from tasks import process_resume_task

router = APIRouter()

UPLOAD_DIR = "/app/uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

@router.post("/", response_model=JobResponse)
def create_job(job: JobCreate, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    new_job = models.Job(**job.model_dump(), owner_id=current_user.id)
    db.add(new_job)
    db.commit()
    db.refresh(new_job)
    return new_job

@router.get("/", response_model=List[JobResponse])
def get_jobs(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    return db.query(models.Job).filter(models.Job.owner_id == current_user.id).all()

@router.get("/{job_id}", response_model=JobResponse)
def get_job(job_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    job = db.query(models.Job).filter(models.Job.id == job_id, models.Job.owner_id == current_user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job

@router.get("/{job_id}/candidates", response_model=List[CandidateResponse])
def get_job_candidates(job_id: int, db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    # Verify ownership
    job = db.query(models.Job).filter(models.Job.id == job_id, models.Job.owner_id == current_user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    
    # Return candidates ordered by score
    candidates = db.query(models.Candidate).filter(models.Candidate.job_id == job_id).order_by(models.Candidate.match_score.desc()).all()
    return candidates

@router.post("/{job_id}/upload", response_model=BatchProcessResponse)
async def upload_resumes(
    job_id: int,
    files: List[UploadFile] = File(...),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    # Verify ownership
    job = db.query(models.Job).filter(models.Job.id == job_id, models.Job.owner_id == current_user.id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")

    accepted_files = 0
    for file in files:
        if not file.filename:
            continue
            
        # Create a safe file path
        # In a real app we might hash the filename to avoid collisions
        safe_filename = file.filename.replace(" ", "_").lower()
        file_path = os.path.join(UPLOAD_DIR, f"{job_id}_{safe_filename}")
        
        # Save file to volume
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Enqueue the background task
        # process_resume_task.delay(file_path, file.filename, job_id)  <-- Proper Celery
        # For immediate MVP / development ease, we can also just run it inline if we prefer,
        # but the prompt asked for bulk queueing.
        try:
            process_resume_task.delay(file_path, file.filename, job_id)
            accepted_files += 1
        except Exception as e:
            print(f"Failed to queue task: {e}")
            
    return {"message": "Resumes queued for processing", "job_id": job_id, "files_accepted": accepted_files}
