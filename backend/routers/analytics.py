from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
import models
from database import get_db
from routers.auth import get_current_user

router = APIRouter()

@router.get("/dashboard")
def get_analytics_dashboard(db: Session = Depends(get_db), current_user: models.User = Depends(get_current_user)):
    # Calculate stats for the current user's jobs
    user_jobs_subquery = db.query(models.Job.id).filter(models.Job.owner_id == current_user.id).subquery()
    
    total_jobs = db.query(models.Job).filter(models.Job.owner_id == current_user.id).count()
    
    total_candidates = db.query(models.Candidate).filter(models.Candidate.job_id.in_(user_jobs_subquery)).count()
    
    avg_score_result = db.query(func.avg(models.Candidate.match_score)).filter(models.Candidate.job_id.in_(user_jobs_subquery)).scalar()
    avg_score = round(avg_score_result, 1) if avg_score_result else 0.0
    
    shortlisted = db.query(models.Candidate).filter(
        models.Candidate.job_id.in_(user_jobs_subquery),
        models.Candidate.recommendation == "Shortlist"
    ).count()

    return {
        "total_jobs": total_jobs,
        "total_candidates": total_candidates,
        "average_match_score": avg_score,
        "shortlisted_candidates": shortlisted
    }
