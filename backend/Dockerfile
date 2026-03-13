FROM python:3.10-slim

WORKDIR /app

# Install system dependencies needed for compiling psycopg2 and spaCy
RUN apt-get update && apt-get install -y \
    build-essential \
    libpq-dev \
    && rm -rf /var/lib/apt/lists/*

COPY requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt
# Download spacy english model
RUN python -m spacy download en_core_web_sm

COPY . .

# Environment variables
ENV PORT=8000
EXPOSE 8000
