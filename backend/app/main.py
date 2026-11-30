
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from app.data.ml_questions import ML_QUESTIONS
from app.data.ai_questions import AI_QUESTIONS
from app.data.cybersecurity_questions import CYBERSECURITY_QUESTIONS
from app.evaluation import evaluate_answer

app = FastAPI(title="Viva Bol API")

ALL_QUESTIONS = (
    ML_QUESTIONS
    + AI_QUESTIONS
    + CYBERSECURITY_QUESTIONS
)


class AnswerSubmission(BaseModel):
    question_id: str
    answer: str


@app.get("/health")
def health_check() -> dict[str, str]:
    return {
        "status": "ok",
        "app": "Viva Bol"
    }


@app.get("/questions")
def get_questions() -> list[dict]:
    return [
        {
            "id": q["id"],
            "subject": q["subject"],
            "topic": q["topic"],
            "question": q["question"],
            "difficulty": q["difficulty"]
        }
        for q in ALL_QUESTIONS
    ]


@app.post("/submit-answer")
def submit_answer(submission: AnswerSubmission):
    question = next(
        (
            q for q in ALL_QUESTIONS
            if q["id"] == submission.question_id
        ),
        None
    )

    if question is None:
        raise HTTPException(
            status_code=404,
            detail="Question not found"
        )

    return evaluate_answer(
        submission.answer,
        question["key_concepts"]
    )
