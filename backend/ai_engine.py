import spacy
from sentence_transformers import SentenceTransformer, util
import re
import json

# Load Spacy model for entity extraction
try:
    nlp = spacy.load("en_core_web_sm")
except OSError:
    print("Warning: en_core_web_sm not found. Run: python -m spacy download en_core_web_sm")
    nlp = spacy.blank("en")

# Load lightweight sentence transformer model
# all-MiniLM-L6-v2 is fast and small (~80MB), great for CPU local inference
model = SentenceTransformer('all-MiniLM-L6-v2')

def extract_years_of_experience(text: str) -> float:
    # Very basic regex heuristic for years of experience
    match = re.search(r'(\d+)\+?\s+years?(?:\s+of)?\s+experience', text, re.IGNORECASE)
    if match:
        return float(match.group(1))
    return 0.0

def extract_skills_with_spacy(text: str) -> list[str]:
    doc = nlp(text)
    # Heuristic: looking for PROPN or NOUN that might be skills, 
    # but actual implementation usually requires a predefined skill gazetteer.
    # For MVP, we extract common tech keywords based on a hardcoded list or entities.
    # Or simply return a naive set of capitalized words that look like tech.
    # We will use a basic keyword heuristic here.
    common_tech = ["python", "javascript", "react", "nextjs", "aws", "docker", "kubernetes", 
                   "sql", "postgres", "fastapi", "node.js", "java", "c++", "machine learning", "ai"]
    found_skills = set()
    text_lower = text.lower()
    for tech in common_tech:
        if tech in text_lower:
            found_skills.add(tech.capitalize())
    return list(found_skills)


def calculate_match_score(resume_text: str, job_description: str) -> float:
    if not job_description or not resume_text:
        return 0.0
    # Compute embeddings
    embeddings1 = model.encode(resume_text, convert_to_tensor=True)
    embeddings2 = model.encode(job_description, convert_to_tensor=True)
    # Compute cosine similarities
    cosine_scores = util.cos_sim(embeddings1, embeddings2)
    score = cosine_scores.item() * 100
    
    # Cap score between 0 and 100
    return max(0.0, min(100.0, score))


def analyze_resume(resume_text: str, job_description: str = "") -> dict:
    # 1. Extract Info
    years_exp = extract_years_of_experience(resume_text)
    skills = extract_skills_with_spacy(resume_text)
    
    # 2. Calculate match score based on semantic similarity
    match_score = calculate_match_score(resume_text, job_description)
    
    # 3. Formulate recommendation
    recommendation = "Reject"
    if match_score > 75:
        recommendation = "Shortlist"
    elif match_score > 50:
        recommendation = "Consider"

    return {
        "skills": json.dumps(skills),
        "years_of_experience": years_exp,
        "match_score": match_score,
        "recommendation": recommendation,
        "strengths": f"Found {len(skills)} relevant skills.",
        "weaknesses": "Review required."
    }
