import json
import os
import pdfplumber
import docx
from openai import OpenAI
from pydantic import BaseModel
from typing import List, Optional
from dotenv import load_dotenv

load_dotenv()

# Initialize OpenAI Client lazily
def get_openai_client():
    api_key = os.getenv("OPENAI_API_KEY")
    if not api_key:
        print("WARNING: OPENAI_API_KEY not found in environment.")
    return OpenAI(api_key=api_key) if api_key else None

class CandidateAnalysis(BaseModel):
    candidate_name: str
    skills: List[str]
    years_of_experience: float
    education: str
    key_technologies: List[str]
    job_roles: List[str]
    score: int
    strengths: str
    weaknesses: str

def extract_text_from_pdf(file_path: str) -> str:
    text = ""
    try:
        with pdfplumber.open(file_path) as pdf:
            for page in pdf.pages:
                extracted = page.extract_text()
                if extracted:
                    text += extracted + "\n"
    except Exception as e:
        print(f"Error reading PDF {file_path}: {e}")
    return text

def extract_text_from_docx(file_path: str) -> str:
    text = ""
    try:
        doc = docx.Document(file_path)
        for para in doc.paragraphs:
            text += para.text + "\n"
    except Exception as e:
        print(f"Error reading DOCX {file_path}: {e}")
    return text

def extract_text_from_file(file_path: str, filename: str) -> str:
    if filename.lower().endswith('.pdf'):
        return extract_text_from_pdf(file_path)
    elif filename.lower().endswith('.docx'):
        return extract_text_from_docx(file_path)
    else:
        # Fallback to simple read if it's txt, etc
        with open(file_path, "r", encoding="utf-8", errors="ignore") as f:
            return f.read()

def analyze_resume_with_openai(resume_text: str, job_description: Optional[str] = None) -> dict:
    prompt = f"""
    You are an expert technical HR recruiter. Please analyze the following resume and extract the required information.
    If a job description is provided, score the candidate from 0 to 100 based on how well their skills, experience, and education match the job description.
    If NO job description is provided, score the candidate based on their overall impact, general skills, and experience level (from 0 to 100).
    
    Job Description (if any):
    {job_description or "None provided. Analyze generally."}
    
    Resume Text:
    {resume_text}
    """

    try:
        client = get_openai_client()
        if not client:
            raise Exception("OpenAI Client not initialized (Missing API Key)")
            
        response = client.beta.chat.completions.parse(
            model="gpt-4o-mini",
            messages=[
                {"role": "system", "content": "You are a specialized AI designed to parse resumes and evaluate candidates."},
                {"role": "user", "content": prompt}
            ],
            response_format=CandidateAnalysis,
        )
        # Parse the pydantic model directly
        return response.choices[0].message.parsed.model_dump()
    except Exception as e:
        print(f"OpenAI API Error: {e}")
        return {
            "candidate_name": "Unknown",
            "skills": [],
            "years_of_experience": 0,
            "education": "Unknown",
            "key_technologies": [],
            "job_roles": [],
            "score": 0,
            "strengths": "Error analyzing",
            "weaknesses": "Error analyzing"
        }
