from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime

class JobBase(BaseModel):
    title: str
    description: str
    required_skills: str
    preferred_skills: Optional[str] = None
    experience_requirements: Optional[str] = None

class JobCreate(JobBase):
    pass

class JobResponse(JobBase):
    id: int
    created_at: datetime
    owner_id: int
    class Config:
        from_attributes = True

class CandidateResponse(BaseModel):
    id: int
    name: str
    email: Optional[str] = None
    skills: str
    years_of_experience: float
    education: Optional[str] = None
    key_technologies: str
    job_roles: str
    
    match_score: float
    strengths: Optional[str] = None
    weaknesses: Optional[str] = None
    recommendation: Optional[str] = None
    
    resume_file_path: str
    created_at: datetime
    job_id: int
    
    class Config:
        from_attributes = True

class BatchProcessResponse(BaseModel):
    message: str
    job_id: int
    files_accepted: int
