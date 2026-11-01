
from pathlib import Path
import json

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy.orm import Session
from sqlalchemy import select, func
from sqlalchemy.exc import IntegrityError

from pydantic import BaseModel, Field

from database import Base, engine, get_db
from models import User, LessonProgress, ExamAttempt
from certificates import router as certificate_router

from schemas import (
    UserCreate,
    UserResponse,
    UserLogin,
    TokenResponse
)

from security import (
    hash_password,
    verify_password,
    create_access_token,
    verify_access_token
)


# ==============================
# TRAINING & EXAM DATA
# ==============================

ROOT = Path(__file__).resolve().parent

CATALOG = json.loads(
    (ROOT / "course_manifest.json").read_text(
        encoding="utf-8"
    )
)

EXAMS = json.loads(
    (ROOT / "exam_questions.json").read_text(
        encoding="utf-8"
    )
)

LEVELS = (
    "beginner",
    "intermediate",
    "advanced"
)

PASS_MARKS = {
    "beginner": 70,
    "intermediate": 75,
    "advanced": 80
}

COURSES_BY_ID = {
    course["id"]: course
    for course in CATALOG
}


# ==============================
# APPLICATION
# ==============================

app = FastAPI(
    title="Security Awareness Tool",
    version="1.1.0"
)

# Certificate issuance, PDF download and verification.
app.include_router(certificate_router)

app.add_middleware(
    CORSMiddleware,

    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:5175",
        "http://127.0.0.1:5175",
    ],

    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
)

# Creates missing tables without deleting existing users.
Base.metadata.create_all(bind=engine)


# ==============================
# AUTH HELPERS
# ==============================

def current_user(
    user_id: int = Depends(verify_access_token),
    db: Session = Depends(get_db)
) -> User:

    user = db.get(User, user_id)

    if user is None:
        raise HTTPException(
            status_code=401,
            detail="User not found"
        )

    return user


# ==============================
# LEVEL HELPERS
# ==============================

def passed_levels(
    db: Session,
    user_id: int
) -> dict[str, bool]:

    rows = db.scalars(
        select(ExamAttempt).where(
            ExamAttempt.user_id == user_id,
            ExamAttempt.passed.is_(True)
        )
    ).all()

    return {
        level: any(
            row.level == level
            for row in rows
        )
        for level in LEVELS
    }


def require_level(
    db: Session,
    user_id: int,
    level: str
):

    if level not in LEVELS:
        raise HTTPException(
            status_code=404,
            detail="Unknown level"
        )

    index = LEVELS.index(level)

    if index > 0:
        previous_level = LEVELS[index - 1]

        if not passed_levels(
            db,
            user_id
        )[previous_level]:

            raise HTTPException(
                status_code=403,
                detail="Pass previous level first"
            )


def completed_count(
    db: Session,
    user_id: int,
    level: str
) -> int:

    course_ids = [
        course["id"]
        for course in CATALOG
        if course["level"] == level
    ]

    return db.scalar(
        select(func.count())
        .select_from(LessonProgress)
        .where(
            LessonProgress.user_id == user_id,
            LessonProgress.course_id.in_(course_ids)
        )
    ) or 0


# ==============================
# REQUEST SCHEMAS
# ==============================

class LessonSubmission(BaseModel):
    course_id: str = Field(
        min_length=1,
        max_length=80
    )

    lesson_index: int = Field(ge=0)
    answer: int = Field(ge=0, le=3)


class ExamSubmission(BaseModel):
    level: str
    answers: dict[str, int]


# ==============================
# ORIGINAL AUTH ROUTES
# ==============================

@app.get("/")
def home():
    return {
        "message": "Welcome to Security Awareness Tool",
        "status": "success"
    }


@app.post(
    "/register",
    response_model=UserResponse,
    status_code=status.HTTP_201_CREATED
)
def register(
    user: UserCreate,
    db: Session = Depends(get_db)
):

    email = str(user.email).strip().lower()

    existing_user = db.scalar(
        select(User).where(
            User.email == email
        )
    )

    if existing_user:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    new_user = User(
        full_name=user.full_name.strip(),
        email=email,
        hashed_password=hash_password(user.password),
        role="user",  # Account permissions are NOT selected by the user.
        professional_position=user.professional_position,
        date_of_birth=(
            user.date_of_birth.isoformat()
            if user.date_of_birth is not None else None
        ),
        phone_number=user.phone_number,
    )

    db.add(new_user)

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    db.refresh(new_user)

    return new_user


@app.post(
    "/login",
    response_model=TokenResponse
)
def login(
    credentials: UserLogin,
    db: Session = Depends(get_db)
):

    email = str(
        credentials.email
    ).strip().lower()

    user = db.scalar(
        select(User).where(
            User.email == email
        )
    )

    if user is None or not verify_password(
        credentials.password,
        user.hashed_password
    ):

        raise HTTPException(
            status_code=401,
            detail="Invalid email or password",
            headers={
                "WWW-Authenticate": "Bearer"
            }
        )

    return TokenResponse(
        access_token=create_access_token(
            user.id
        ),
        token_type="bearer"
    )


@app.get(
    "/users/me",
    response_model=UserResponse
)
def get_current_user(
    user: User = Depends(current_user)
):
    return user


# ==============================
# LOAD SAVED PROGRESS
# ==============================

@app.get("/learning/me")
def get_learning_state(
    user: User = Depends(current_user),
    db: Session = Depends(get_db)
):

    progress_rows = db.scalars(
        select(LessonProgress).where(
            LessonProgress.user_id == user.id
        )
    ).all()

    attempts = db.scalars(
        select(ExamAttempt)
        .where(
            ExamAttempt.user_id == user.id
        )
        .order_by(
            ExamAttempt.submitted_at.desc(),
            ExamAttempt.id.desc()
        )
    ).all()

    completed = {
        f"{row.course_id}:{row.lesson_index}": True
        for row in progress_rows
    }

    level_progress = {}

    for level in LEVELS:

        total = sum(
            len(course["lessons"])
            for course in CATALOG
            if course["level"] == level
        )

        level_progress[level] = {
            "completed": completed_count(
                db,
                user.id,
                level
            ),
            "total": total
        }

    return {
        "completed": completed,
        "passedLevels": passed_levels(
            db,
            user.id
        ),
        "levelProgress": level_progress,
        "attempts": [
            {
                "id": attempt.id,
                "level": attempt.level,
                "score": attempt.score,
                "correctCount": attempt.correct_count,
                "total": attempt.total,
                "passed": attempt.passed,
                "submittedAt": (
                    attempt.submitted_at.isoformat()
                )
            }
            for attempt in attempts
        ]
    }


# ==============================
# SAVE LESSON COMPLETION
# ==============================

@app.post("/learning/complete")
def complete_lesson(
    payload: LessonSubmission,
    user: User = Depends(current_user),
    db: Session = Depends(get_db)
):

    course = COURSES_BY_ID.get(
        payload.course_id
    )

    if (
        not course
        or payload.lesson_index >= len(
            course["lessons"]
        )
    ):
        raise HTTPException(
            status_code=404,
            detail="Lesson not found"
        )

    require_level(
        db,
        user.id,
        course["level"]
    )

    existing = db.scalar(
        select(LessonProgress).where(
            LessonProgress.user_id == user.id,
            LessonProgress.course_id == (
                payload.course_id
            ),
            LessonProgress.lesson_index == (
                payload.lesson_index
            )
        )
    )

    if existing is None:

        progress = LessonProgress(
            user_id=user.id,
            course_id=payload.course_id,
            lesson_index=payload.lesson_index
        )

        db.add(progress)

        try:
            db.commit()

        except IntegrityError:
            db.rollback()

    return {
        "completed": True,
        "course_id": payload.course_id,
        "lesson_index": payload.lesson_index
    }


# ==============================
# GET FINAL EXAM
# ==============================

@app.get("/exams/{level}")
def exam_questions(
    level: str,
    user: User = Depends(current_user),
    db: Session = Depends(get_db)
):

    require_level(
        db,
        user.id,
        level
    )

    required = sum(
        len(course["lessons"])
        for course in CATALOG
        if course["level"] == level
    )

    if completed_count(
        db,
        user.id,
        level
    ) != required:

        raise HTTPException(
            status_code=403,
            detail=(
                f"Complete all {required} "
                "lessons first"
            )
        )

    # Answers are not sent before submission.
    questions = [
        {
            "id": question["id"],
            "category": question["category"],
            "question": question["question"],
            "options": question["options"]
        }
        for question in EXAMS[level]
    ]

    return {
        "level": level,
        "passMark": PASS_MARKS[level],
        "questions": questions
    }


# ==============================
# GRADE & SAVE EXAM
# ==============================

@app.post("/exams/submit")
def submit_exam(
    payload: ExamSubmission,
    user: User = Depends(current_user),
    db: Session = Depends(get_db)
):

    level = payload.level

    require_level(
        db,
        user.id,
        level
    )

    required = sum(
        len(course["lessons"])
        for course in CATALOG
        if course["level"] == level
    )

    if completed_count(
        db,
        user.id,
        level
    ) != required:

        raise HTTPException(
            status_code=403,
            detail="Complete all lessons first"
        )

    questions = EXAMS[level]

    question_ids = {
        question["id"]
        for question in questions
    }

    valid_answers = (
        set(payload.answers) == question_ids
        and all(
            type(value) is int
            and 0 <= value < 4
            for value in payload.answers.values()
        )
    )

    if not valid_answers:
        raise HTTPException(
            status_code=422,
            detail=(
                "Submit one valid answer "
                "for every question"
            )
        )

    correct_count = sum(
        payload.answers[question["id"]]
        == question["answer"]
        for question in questions
    )

    score = round(
        100 * correct_count / len(questions)
    )

    passed = (
        score >= PASS_MARKS[level]
    )

    attempt = ExamAttempt(
        user_id=user.id,
        level=level,
        correct_count=correct_count,
        total=len(questions),
        score=score,
        passed=passed
    )

    db.add(attempt)
    db.commit()
    db.refresh(attempt)

    review = [
        {
            "id": question["id"],
            "answer": question["answer"],
            "explanation": question["explanation"]
        }
        for question in questions
    ]

    return {
        "id": attempt.id,
        "level": level,
        "correct": correct_count,
        "score": score,
        "passed": passed,
        "total": len(questions),
        "passMark": PASS_MARKS[level],
        "review": review
    }
