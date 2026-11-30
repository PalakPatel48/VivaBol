# Viva Bol

**Your knowledge. Your language. Your confidence.**

Viva Bol is a voice-first, multilingual technical viva practice platform that helps students explain concepts in their preferred language through voice or text, with concept-based feedback across different subjects.

## Features

- Multilingual practice in English, Hindi and Gujarati.
- Voice-based or text-based answer submission.
- Technical viva questions across different subjects.
- Concept-based feedback highlighting identified and missed concepts.
- Session summary to help students identify topics to revisit.

## How It Works

1. Choose your preferred language.
2. Select a subject.
3. Answer viva questions using voice or text.
4. Review concept-based feedback.
5. Identify areas for improvement.

## Technology Stack

- **Frontend:** Next.js, React, TypeScript
- **Backend:** Python, FastAPI
- **Deployment:** Docker and Docker Compose

## Run Locally

Prerequisite: Docker Desktop installed and running.

From the project root, run:

```bash
docker compose up -d --build
```

Open the application:

- Frontend: http://localhost:3000
- Backend health: http://localhost:8000/health
- API documentation: http://localhost:8000/docs

To stop the application:

```bash
docker compose down
```

## Project Structure

```text
VivaBol/
├── backend/
│   ├── app/
│   ├── tests/
│   ├── Dockerfile
│   └── requirements.txt
├── frontend/
│   ├── src/
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```

## About the Feedback

Viva Bol provides practice-oriented concept feedback based on configured expected concepts and aliases. It is designed to support learning and self-improvement, not to replace a human examiner or provide certified assessment.

## Project Status

Student prototype developed for the Wispr Flow × Scaler Hackathon.

## Tagline

**બોલો તમારી રીતે — Speak in your own way.**