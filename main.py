import os
import shutil
from typing import List, Optional
from fastapi import FastAPI, File, UploadFile, Form, BackgroundTasks
from fastapi.responses import JSONResponse, FileResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
from ai_analyzer import extract_text_from_file, analyze_resume_with_openai

app = FastAPI(title="AI Resume Screening Tool")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Ensure temp directory exists for file uploads
UPLOAD_DIR = "temp_uploads"
os.makedirs(UPLOAD_DIR, exist_ok=True)

# Mount static files (Frontend)
app.mount("/static", StaticFiles(directory="static"), name="static")

@app.get("/")
async def read_index():
    return FileResponse("static/index.html")

@app.post("/api/analyze")
async def analyze_resumes(
    files: List[UploadFile] = File(...),
    job_description: Optional[str] = Form(None)
):
    results = []
    
    for file in files:
        file_path = os.path.join(UPLOAD_DIR, file.filename)
        # Save file temporarily
        try:
            with open(file_path, "wb") as buffer:
                shutil.copyfileobj(file.file, buffer)
            
            # Extract text
            resume_text = extract_text_from_file(file_path, file.filename)
            
            # Analyze with OpenAI
            analysis = analyze_resume_with_openai(resume_text, job_description)
            
            # Add filename to results
            analysis["filename"] = file.filename
            
            results.append(analysis)
        except Exception as e:
            print(f"Error processing {file.filename}: {e}")
        finally:
            # Clean up the file after processing
            if os.path.exists(file_path):
                os.remove(file_path)
    
    # Sort results by score (highest first)
    results.sort(key=lambda x: x.get("score", 0), reverse=True)
    
    return JSONResponse(content={"results": results})

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
