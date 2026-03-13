# AI Resume Intelligence Platform

A production-ready Enterprise SaaS platform that allows HR departments to upload, analyze, and rank hundreds of resumes against job descriptions efficiently. It operates **100% locally** using open-source AI models, completely eliminating expensive external API costs.

## Architecture

*   **Frontend:** Next.js, React, TailwindCSS, Framer Motion (Premium SaaS UI)
*   **Backend:** Python FastAPI, SQLAlchemy, JWT Authentication
*   **AI Engine:** `sentence-transformers` (all-MiniLM-L6-v2) for native semantic matching & `spaCy` for entity extraction.
*   **Background Processing:** Celery + Redis for asynchronous bulk resume analysis (up to 100/batch).
*   **Database:** PostgreSQL

## Quickstart (Docker Compose)

The easiest way to run the entire stack is using Docker.

1.  Make sure you have Docker and Docker Compose installed.
2.  Run the following command in the root directory:

```bash
docker-compose up --build
```

This will spin up:
-   PostgreSQL Database (`localhost:5432`)
-   Redis Message Broker (`localhost:6379`)
-   FastAPI Backend Server (`localhost:8000`)
-   Celery Background Worker (Processing resumes)
-   Next.js Frontend Application (`localhost:3000`)

## Usage Instructions

1.  Open your browser to `http://localhost:3000`
2.  Click **Create Workspace** and register your initial HR account.
3.  Once in the dashboard, navigate to **Job Pipelines** > **Create Job Role**.
4.  Define a job description and required skills (e.g., Python, React).
5.  Open the newly created job pipeline.
6.  Drag and drop up to 100 PDF or DOCX resumes into the upload area.
7.  Click **Run AI Analysis**.
8.  The resumes are queued into the Celery worker. Watch the dashboard automatically populate and rank candidates natively in the background.

## Manual Setup (Development Mode)

### Backend Setup
```bash
cd backend
python -m venv venv
source venv/bin/activate  # or venv\Scripts\activate on Windows
pip install -r requirements.txt
python -m spacy download en_core_web_sm
uvicorn main:app --reload
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

*(Note: You must also have Redis and Postgres running locally if completely bypassing Docker).*
