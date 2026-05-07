# Placify AI - Placement Prediction Platform

## Project Overview
Placify AI is a full-stack placement readiness platform. Users authenticate, upload a resume PDF, provide aptitude/communication/coding inputs, and receive role prediction, company tier classification, salary estimate, ATS feedback, and skill-gap recommendations.

## Technology Stack
- **Frontend:** React, Vite, React Router, Axios, Recharts, jsPDF
- **Backend:** FastAPI, Uvicorn, SQLite, python-jose, bcrypt
- **ML/NLP:** Scikit-learn, pandas, numpy, joblib, NLTK, PyPDF2

## Repository Layout
```text
Placify-MP/
├── client/
├── server/
├── docker-compose.yml
├── .env.example
└── README.md
```

## Environment Setup
1. Copy `.env.example` to `.env`.
2. Set a strong `PLACIFY_SECRET_KEY`.
3. Adjust CORS and cookie settings for your environment.

Key environment variables:
- `PLACIFY_SECRET_KEY` (required)
- `CORS_ALLOW_ORIGINS` (comma-separated origins)
- `AUTH_RATE_LIMIT_PER_MIN`
- `ANALYSIS_RATE_LIMIT_PER_MIN`
- `COOKIE_SECURE`, `COOKIE_SAMESITE`
- `PLACIFY_DB_PATH`

## Local Development

### Backend
```bash
cd server
pip install -r requirements.txt
python migrate.py
python main.py
```

### Frontend
```bash
cd client
npm install
npm run dev
```

Open: `http://localhost:5173`

## Docker
```bash
docker compose up --build
```

## API Endpoints
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `POST /api/analysis`
- `GET /api/analysis/history`
- `GET /api/analysis/{id}`
- `GET /api/health`
- `GET /api/metrics`

## Quality and Operations
- Structured request logging and global error handling
- In-memory per-IP rate limiting for auth and analysis endpoints
- Cookie-based auth support (`httpOnly` cookie)
- Basic schema migration tracking (`schema_migrations`)
- CI pipeline for frontend lint/build and backend pytest

## Testing
```bash
cd server
python -m pytest -q
```

Legacy scenario scripts:
```bash
cd server
python test_cases.py
python test_10_cases.py
```
Outputs are written to `server/tests/artifacts/`.

## Data Files
- Default SQLite location is `server/data/placify.db`.
- Keep all database files under `server/data/` for clean project organization.
