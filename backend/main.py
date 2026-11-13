
from pathlib import Path
import json
import secrets
import hashlib
import os
import smtplib
from datetime import datetime, timedelta, timezone
from email.message import EmailMessage
from urllib.parse import quote

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware

from sqlalchemy.orm import Session
from sqlalchemy import select, func, update
from sqlalchemy.exc import IntegrityError

from pydantic import BaseModel, Field, EmailStr, field_validator
from dotenv import load_dotenv

from database import Base, engine, get_db
from models import (
    User,
    LessonProgress,
    ExamAttempt,
    UserInvitation,
    TrainingModule,
    TrainingLesson,
    ExamQuestion,
)
from certificates import router as certificate_router, Certificate

from schemas import (
    UserCreate,
    UserResponse,
    UserLogin,
    TokenResponse,
    AdminUserInvite,
    ActivateInvitation
)

from security import (
    hash_password,
    verify_password,
    create_access_token,
    verify_access_token
)


# ==========================================
# TRAINING & EXAM DATA
# ==========================================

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


# ==========================================
# APPLICATION
# ==========================================

app = FastAPI(
    title="Security Awareness Tool",
    version="1.1.0"
)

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
    allow_methods=["GET", "POST", "PUT", "DELETE"],
    allow_headers=["Content-Type", "Authorization"],
)

Base.metadata.create_all(bind=engine)


# ==========================================
# AUTH HELPERS
# ==========================================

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


# ==========================================
# ADMIN SECURITY
# ==========================================

def require_admin(
    user: User = Depends(current_user)
) -> User:

    if user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Administrator access required"
        )

    return user


# ==========================================
# LEVEL HELPERS
# ==========================================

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


def active_lesson_count(db: Session, level: str) -> int:
    """Count only active lessons belonging to active modules."""
    return db.scalar(
        select(func.count(TrainingLesson.id))
        .join(TrainingModule, TrainingLesson.module_id == TrainingModule.id)
        .where(
            TrainingModule.level == level,
            TrainingModule.is_active.is_(True),
            TrainingLesson.is_active.is_(True),
        )
    ) or 0


def completed_count(db: Session, user_id: int, level: str) -> int:
    """Count completed active lessons, preserving existing progress IDs."""
    return db.scalar(
        select(func.count())
        .select_from(LessonProgress)
        .join(
            TrainingLesson,
            (LessonProgress.course_id == TrainingLesson.module_id)
            & (LessonProgress.lesson_index == TrainingLesson.position),
        )
        .join(TrainingModule, TrainingLesson.module_id == TrainingModule.id)
        .where(
            LessonProgress.user_id == user_id,
            TrainingModule.level == level,
            TrainingModule.is_active.is_(True),
            TrainingLesson.is_active.is_(True),
        )
    ) or 0


# ==========================================
# REQUEST SCHEMAS
# ==========================================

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


# ==========================================
# HOME
# ==========================================

@app.get("/")
def home():
    return {
        "message": "Welcome to Security Awareness Tool",
        "status": "success"
    }


# ==========================================
# REGISTER
# ==========================================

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
        role="user",
        status="Active",
        professional_position=user.professional_position,
        date_of_birth=(
            user.date_of_birth.isoformat()
            if user.date_of_birth is not None
            else None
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


# ==========================================
# LOGIN
# ==========================================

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


# ==========================================
# CURRENT USER PROFILE
# ==========================================

@app.get(
    "/users/me",
    response_model=UserResponse
)
def get_current_user(
    user: User = Depends(current_user)
):
    return user


# ==========================================
# LOAD SAVED PROGRESS
# ==========================================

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

        total = active_lesson_count(db, level)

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


# ==========================================
# SAVE LESSON COMPLETION
# ==========================================

@app.post("/learning/complete")
def complete_lesson(
    payload: LessonSubmission,
    user: User = Depends(current_user),
    db: Session = Depends(get_db)
):
    module = db.get(TrainingModule, payload.course_id)
    lesson = db.scalar(
        select(TrainingLesson).where(
            TrainingLesson.module_id == payload.course_id,
            TrainingLesson.position == payload.lesson_index,
            TrainingLesson.is_active.is_(True)
        )
    )

    if module is None or not module.is_active or lesson is None:
        raise HTTPException(status_code=404, detail="Lesson not found")

    require_level(db, user.id, module.level)

    if payload.answer != lesson.answer:
        return {
            "correct": False,
            "completed": False,
            "explanation": lesson.explanation,
            "course_id": payload.course_id,
            "lesson_index": payload.lesson_index,
        }

    existing = db.scalar(
        select(LessonProgress).where(
            LessonProgress.user_id == user.id,
            LessonProgress.course_id == payload.course_id,
            LessonProgress.lesson_index == payload.lesson_index,
        )
    )

    if existing is None:
        db.add(LessonProgress(
            user_id=user.id,
            course_id=payload.course_id,
            lesson_index=payload.lesson_index,
        ))
        try:
            db.commit()
        except IntegrityError:
            db.rollback()
            # Another request may have saved the same lesson concurrently.
            existing = db.scalar(
                select(LessonProgress).where(
                    LessonProgress.user_id == user.id,
                    LessonProgress.course_id == payload.course_id,
                    LessonProgress.lesson_index == payload.lesson_index,
                )
            )
            if existing is None:
                raise

    return {
        "correct": True,
        "completed": True,
        "explanation": lesson.explanation,
        "course_id": payload.course_id,
        "lesson_index": payload.lesson_index,
    }


# ==========================================
# GET FINAL EXAM
# ==========================================

@app.get("/exams/{level}")
def exam_questions(
    level: str,
    user: User = Depends(current_user),
    db: Session = Depends(get_db)
):
    require_level(db, user.id, level)
    required = active_lesson_count(db, level)
    if required == 0 or completed_count(db, user.id, level) != required:
        raise HTTPException(
            status_code=403,
            detail=f"Complete all {required} lessons first"
        )

    questions_db = db.scalars(
        select(ExamQuestion)
        .where(
            ExamQuestion.level == level,
            ExamQuestion.is_active.is_(True)
        )
        .order_by(ExamQuestion.id)
    ).all()

    if not questions_db:
        raise HTTPException(status_code=404, detail="No active questions for this exam")

    return {
        "level": level,
        "passMark": PASS_MARKS[level],
        "questions": [
            {
                "id": q.id,
                "category": q.category,
                "question": q.question,
                "options": json.loads(q.options_json)
            }
            for q in questions_db
        ]
    }


# ==========================================
# GRADE & SAVE EXAM
# ==========================================

@app.post("/exams/submit")
def submit_exam(
    payload: ExamSubmission,
    user: User = Depends(current_user),
    db: Session = Depends(get_db)
):
    level = payload.level
    require_level(db, user.id, level)

    required = active_lesson_count(db, level)
    if required == 0 or completed_count(db, user.id, level) != required:
        raise HTTPException(status_code=403, detail="Complete all lessons first")

    questions = db.scalars(
        select(ExamQuestion)
        .where(
            ExamQuestion.level == level,
            ExamQuestion.is_active.is_(True)
        )
        .order_by(ExamQuestion.id)
    ).all()

    if not questions:
        raise HTTPException(status_code=404, detail="No active questions for this exam")

    question_ids = {q.id for q in questions}
    valid_answers = (
        set(payload.answers) == question_ids
        and all(type(value) is int and 0 <= value < 4 for value in payload.answers.values())
    )
    if not valid_answers:
        raise HTTPException(
            status_code=422,
            detail="Submit one valid answer for every current question. If the exam changed, reload it."
        )

    correct_count = sum(payload.answers[q.id] == q.answer for q in questions)
    score = round(100 * correct_count / len(questions))
    passed = score >= PASS_MARKS[level]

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

    return {
        "id": attempt.id,
        "level": level,
        "correct": correct_count,
        "score": score,
        "passed": passed,
        "total": len(questions),
        "passMark": PASS_MARKS[level],
        "review": [
            {"id": q.id, "answer": q.answer, "explanation": q.explanation}
            for q in questions
        ]
    }


# ==========================================
# ADMIN DASHBOARD - TOTAL USERS
# ==========================================

@app.get("/admin/dashboard/total-users")
def admin_total_users(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):

    total_users = db.scalar(
        select(func.count(User.id)).where(
            User.role == "user"
        )
    ) or 0

    return {
        "totalUsers": total_users
    }


# ==========================================
# ADMIN DASHBOARD - USERS BY LEVEL
# ==========================================

@app.get("/admin/dashboard/users-by-level")
def admin_users_by_level(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):

    users = db.scalars(
        select(User).where(
            User.role == "user"
        )
    ).all()

    result = {
        "beginner": 0,
        "intermediate": 0,
        "advanced": 0
    }

    for user in users:
        passed = passed_levels(db, user.id)

        if passed["intermediate"]:
            result["advanced"] += 1

        elif passed["beginner"]:
            result["intermediate"] += 1

        else:
            result["beginner"] += 1

    return result


# ==========================================
# ADMIN DASHBOARD - COMPLETED TRAININGS
# ==========================================

@app.get("/admin/dashboard/completed-trainings")
def admin_completed_trainings(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Count completed active modules per user, not individual lessons."""
    modules = db.scalars(
        select(TrainingModule).where(TrainingModule.is_active.is_(True))
    ).all()
    active_lessons = db.scalars(
        select(TrainingLesson)
        .join(TrainingModule, TrainingLesson.module_id == TrainingModule.id)
        .where(
            TrainingModule.is_active.is_(True),
            TrainingLesson.is_active.is_(True),
        )
    ).all()
    required = {}
    for lesson in active_lessons:
        required.setdefault(lesson.module_id, set()).add(lesson.position)

    rows = db.execute(
        select(LessonProgress.user_id, LessonProgress.course_id, LessonProgress.lesson_index)
        .join(User, User.id == LessonProgress.user_id)
        .where(User.role == "user")
    ).all()
    completed = {}
    for user_id, course_id, lesson_index in rows:
        completed.setdefault((user_id, course_id), set()).add(lesson_index)

    total = sum(
        1
        for (user_id, module_id), positions in completed.items()
        if required.get(module_id) and required[module_id].issubset(positions)
    )
    return {"completedTrainings": total}


# ==========================================
# ADMIN DASHBOARD - TRAINING COMPLETION TREND
# ==========================================

@app.get("/admin/dashboard/training-trend")
def admin_training_trend(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    """Monthly completions of currently active modules, per user (UTC)."""
    now = datetime.now(timezone.utc)
    months = []
    for offset in range(5, -1, -1):
        absolute_month = now.year * 12 + (now.month - 1) - offset
        year, month_zero_based = divmod(absolute_month, 12)
        months.append((year, month_zero_based + 1))

    counts = {key: 0 for key in months}

    active_modules = db.scalars(
        select(TrainingModule).where(TrainingModule.is_active.is_(True))
    ).all()
    active_module_ids = {module.id for module in active_modules}

    active_lessons = db.scalars(
        select(TrainingLesson).where(
            TrainingLesson.is_active.is_(True),
            TrainingLesson.module_id.in_(active_module_ids),
        )
    ).all() if active_module_ids else []

    required = {}
    for lesson in active_lessons:
        required.setdefault(lesson.module_id, set()).add(lesson.position)

    rows = db.execute(
        select(
            LessonProgress.user_id,
            LessonProgress.course_id,
            LessonProgress.lesson_index,
            LessonProgress.completed_at,
        )
        .join(User, User.id == LessonProgress.user_id)
        .where(User.role == "user")
    ).all()

    progress = {}
    for user_id, course_id, lesson_index, completed_at in rows:
        if course_id in required:
            progress.setdefault((user_id, course_id), {})[lesson_index] = completed_at

    for (_user_id, module_id), completed in progress.items():
        positions = required.get(module_id)
        if not positions or not positions.issubset(completed):
            continue

        completed_on = max(completed[position] for position in positions)
        if completed_on.tzinfo is None:
            # SQLite can return naive timestamps for DateTime(timezone=True).
            completed_on = completed_on.replace(tzinfo=timezone.utc)
        completed_on = completed_on.astimezone(timezone.utc)

        key = (completed_on.year, completed_on.month)
        if key in counts:
            counts[key] += 1

    return {
        "trend": [
            {
                "month": f"{year}-{month:02d}",
                "completedTrainings": counts[(year, month)],
            }
            for year, month in months
        ]
    }


# ==========================================
# ADMIN - USER MANAGEMENT
# LIST ALL USERS
# ==========================================

@app.get("/admin/users")
def admin_list_users(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):

    users = db.scalars(
        select(User)
        .where(User.role == "user")
        .order_by(User.id.desc())
    ).all()

    result = []

    for user in users:
        passed = passed_levels(db, user.id)

        if passed["intermediate"]:
            level = "advanced"

        elif passed["beginner"]:
            level = "intermediate"

        else:
            level = "beginner"

        total_lessons = active_lesson_count(db, level)

        lessons_done = completed_count(
            db,
            user.id,
            level
        )

        exams_passed = sum(
            passed.values()
        )

        # Count certificates actually issued to this user
        certificates_count = db.scalar(
            select(func.count(Certificate.id)).where(
                Certificate.user_id == user.id
            )
        ) or 0

        result.append({
            "id": user.id,
            "name": user.full_name,
            "email": user.email,
            "position": user.professional_position,
            "skill": level.capitalize(),
            "completedLessons": lessons_done,
            "totalLessons": total_lessons,
            "passedExams": exams_passed,
            "certificates": certificates_count
        })

    return result


# ==========================================
# ADMIN - EDIT USER
# ==========================================

ALLOWED_POSITIONS = {
    "employee",
    "manager",
    "team_leader",
    "it_security",
    "student",
    "other"
}


class AdminUserUpdate(BaseModel):

    full_name: str = Field(
        min_length=1,
        max_length=150
    )

    email: EmailStr
    professional_position: str

    @field_validator("full_name")
    @classmethod
    def validate_name(cls, value):
        value = value.strip()

        if not value:
            raise ValueError(
                "Full name is required"
            )

        return value

    @field_validator("professional_position")
    @classmethod
    def validate_position(cls, value):
        value = value.strip()

        if value not in ALLOWED_POSITIONS:
            raise ValueError(
                "Invalid professional position"
            )

        return value


@app.put("/admin/users/{user_id}")
def admin_edit_user(
    user_id: int,
    payload: AdminUserUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):

    user = db.get(User, user_id)

    if user is None or user.role != "user":
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    new_name = payload.full_name.strip()
    new_email = str(payload.email).strip().lower()
    new_position = payload.professional_position

    existing_user = db.scalar(
        select(User).where(
            User.email == new_email,
            User.id != user_id
        )
    )

    if existing_user is not None:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    user.full_name = new_name
    user.email = new_email
    user.professional_position = new_position

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    db.refresh(user)

    return {
        "message": "User updated successfully",
        "id": user.id,
        "name": user.full_name,
        "email": user.email,
        "position": user.professional_position
    }


# ==========================================
# ADMIN - DELETE USER PERMANENTLY
# ==========================================

@app.delete("/admin/users/{user_id}")
def admin_delete_user(
    user_id: int,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db)
):

    # Rechercher l'utilisateur
    user = db.get(User, user_id)

    # Empêcher la suppression d'un administrateur
    if user is None or user.role != "user":
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    deleted_email = user.email

    try:
        # Delete certificates before their linked exam attempts
        db.query(Certificate).filter(
            Certificate.user_id == user_id
        ).delete(synchronize_session=False)

        # Delete learning progress
        db.query(LessonProgress).filter(
            LessonProgress.user_id == user_id
        ).delete(synchronize_session=False)

        # Delete exam attempts
        db.query(ExamAttempt).filter(
            ExamAttempt.user_id == user_id
        ).delete(synchronize_session=False)

        # Delete the user account
        db.delete(user)
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail=(
                "User has other related records that "
                "prevent deletion. Check certificate "
                "storage and foreign-key relationships."
            )
        )

    return {
        "message": "User deleted permanently",
        "id": user_id,
        "email": deleted_email
    }


# ==========================================
# ADMIN INVITATIONS - GMAIL
# ==========================================

load_dotenv(
    Path(__file__).resolve().parent / ".env"
)


def invitation_expired(
    expires_at: datetime
) -> bool:

    if expires_at.tzinfo is None:
        expires_at = expires_at.replace(
            tzinfo=timezone.utc
        )

    return (
        expires_at <= datetime.now(timezone.utc)
    )


def invitation_by_token(
    db: Session,
    token: str
) -> UserInvitation:

    token_hash = hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()

    invitation = db.scalar(
        select(UserInvitation).where(
            UserInvitation.token_hash == token_hash
        )
    )

    if (
        invitation is None
        or invitation.used_at is not None
        or invitation_expired(
            invitation.expires_at
        )
    ):
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired invitation"
        )

    return invitation


def send_invitation_email(
    recipient: str,
    name: str,
    url: str
) -> None:

    sender = os.getenv(
        "SMTP_EMAIL", ""
    ).strip()

    password = os.getenv(
        "SMTP_PASSWORD", ""
    ).replace(" ", "")

    if not sender or not password:
        raise RuntimeError(
            "SMTP_EMAIL and SMTP_PASSWORD must be configured"
        )

    message = EmailMessage()

    message["From"] = sender
    message["To"] = recipient
    message["Subject"] = (
        "Invitation - Security Awareness Tool"
    )

    message.set_content(
        f"Bonjour {name},\n\n"
        "Vous avez été invité(e) à rejoindre Security Awareness Tool.\n"
        "Pour créer votre mot de passe et activer votre compte, ouvrez ce lien :\n"
        f"{url}\n\n"
        "Ce lien expire dans 24 heures et ne peut être utilisé qu'une fois.\n"
        "Si vous n'attendiez pas cette invitation, ignorez ce message.\n"
    )

    host = os.getenv(
        "SMTP_HOST",
        "smtp.gmail.com"
    )

    port = int(
        os.getenv("SMTP_PORT", "587")
    )

    with smtplib.SMTP(
        host,
        port,
        timeout=20
    ) as smtp:

        smtp.starttls()
        smtp.login(sender, password)
        smtp.send_message(message)


# ==========================================
# ADMIN - CREATE USER INVITATION
# ==========================================

@app.post(
    "/admin/invitations",
    status_code=201
)
def admin_create_invitation(
    payload: AdminUserInvite,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):

    email = str(
        payload.email
    ).strip().lower()

    if db.scalar(
        select(User.id).where(
            User.email == email
        )
    ) is not None:

        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    now = datetime.now(timezone.utc)

    pending = db.scalars(
        select(UserInvitation).where(
            UserInvitation.email == email,
            UserInvitation.used_at.is_(None),
        )
    ).all()

    if any(
        not invitation_expired(row.expires_at)
        for row in pending
    ):
        raise HTTPException(
            status_code=409,
            detail=(
                "An invitation is already pending "
                "for this email"
            )
        )

    token = secrets.token_urlsafe(32)

    token_hash = hashlib.sha256(
        token.encode("utf-8")
    ).hexdigest()

    invitation = UserInvitation(
        full_name=payload.full_name.strip(),
        email=email,
        professional_position=payload.professional_position,
        token_hash=token_hash,
        expires_at=now + timedelta(hours=24),
    )

    db.add(invitation)
    db.commit()
    db.refresh(invitation)

    frontend_url = os.getenv(
        "FRONTEND_URL",
        "http://localhost:5173"
    ).rstrip("/")

    activation_url = (
        f"{frontend_url}/activate-invitation"
        f"?token={quote(token)}"
    )

    try:
        send_invitation_email(
            email,
            invitation.full_name,
            activation_url
        )

    except (
        OSError,
        smtplib.SMTPException,
        RuntimeError,
        ValueError
    ) as e:

        print(
            f"ERREUR SMTP : {type(e).__name__}: {e}"
        )

        db.delete(invitation)
        db.commit()

        raise HTTPException(
            status_code=503,
            detail=(
                "Email could not be sent. "
                "Check SMTP configuration"
            )
        )

    return {
        "message": "Invitation sent successfully",
        "email": email,
        "expiresInHours": 24
    }


# ==========================================
# GET INVITATION
# ==========================================

@app.get("/invitations/{token}")
def get_invitation(
    token: str,
    db: Session = Depends(get_db)
):

    invitation = invitation_by_token(
        db,
        token
    )

    return {
        "full_name": invitation.full_name,
        "email": invitation.email,
        "professional_position": invitation.professional_position,
    }


# ==========================================
# ACTIVATE INVITATION
# ==========================================

@app.post(
    "/invitations/activate",
    response_model=UserResponse,
    status_code=201
)
def activate_invitation(
    payload: ActivateInvitation,
    db: Session = Depends(get_db)
):

    invitation = invitation_by_token(
        db,
        payload.token
    )

    if db.scalar(
        select(User.id).where(
            User.email == invitation.email
        )
    ) is not None:

        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    now = datetime.now(timezone.utc)

    result = db.execute(
        update(UserInvitation)
        .where(
            UserInvitation.id == invitation.id,
            UserInvitation.used_at.is_(None)
        )
        .values(used_at=now)
    )

    if result.rowcount != 1:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail="Invitation already used"
        )

    user = User(
        full_name=payload.full_name.strip(),
        email=invitation.email,
        hashed_password=hash_password(
            payload.password
        ),
        role="user",
        status="Active",
        professional_position=invitation.professional_position,
    )

    db.add(user)

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=409,
            detail=(
                "Account already exists "
                "or invitation was used"
            )
        )

    db.refresh(user)

    return user

# ==========================================
# ADMIN - TRAINING MANAGEMENT
# ==========================================
# Existing learning and exam routes are intentionally unchanged.
# Training changes will be synchronized with the user area in a later step.

class TrainingModuleCreate(BaseModel):
    id: str = Field(min_length=1, max_length=80, pattern=r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
    level: str
    title: str = Field(min_length=1, max_length=200)
    description: str = ""

    @field_validator("level")
    @classmethod
    def check_level(cls, value):
        if value not in LEVELS:
            raise ValueError("Invalid training level")
        return value


class TrainingModuleUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    description: str | None = None
    is_active: bool | None = None


class TrainingLessonCreate(BaseModel):
    module_id: str = Field(min_length=1, max_length=80)
    title: str = Field(min_length=1, max_length=200)
    content: str = ""
    question: str = Field(min_length=1)
    options: list[str] = Field(min_length=2)
    answer: int = Field(ge=0)
    explanation: str = ""

    @field_validator("options")
    @classmethod
    def check_options(cls, value):
        if len(value) > 4 or any(not x.strip() for x in value):
            raise ValueError("Provide between 2 and 4 nonempty options")
        return value


class TrainingLessonUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    content: str | None = None
    question: str | None = Field(default=None, min_length=1)
    options: list[str] | None = None
    answer: int | None = Field(default=None, ge=0)
    explanation: str | None = None
    is_active: bool | None = None


def training_lesson_dict(lesson: TrainingLesson) -> dict:
    try:
        options = json.loads(lesson.options_json)
    except (TypeError, ValueError):
        options = []
    return {
        "id": lesson.id,
        "module_id": lesson.module_id,
        "title": lesson.title,
        "content": lesson.content,
        "question": lesson.question,
        "options": options,
        "answer": lesson.answer,
        "explanation": lesson.explanation,
        "position": lesson.position,
        "is_active": lesson.is_active,
    }


def training_module_dict(module: TrainingModule, lessons: list[TrainingLesson]) -> dict:
    return {
        "id": module.id,
        "level": module.level,
        "title": module.title,
        "description": module.description,
        "position": module.position,
        "is_active": module.is_active,
        "lessons": [training_lesson_dict(lesson) for lesson in lessons],
    }


def validate_training_answer(answer: int, options: list[str]):
    if not (2 <= len(options) <= 4):
        raise HTTPException(status_code=422, detail="Provide 2 to 4 options")
    if any(not isinstance(x, str) or not x.strip() for x in options):
        raise HTTPException(status_code=422, detail="Options must not be empty")
    if answer >= len(options):
        raise HTTPException(status_code=422, detail="Answer is outside the options")


@app.get("/admin/training/modules")
def admin_training_modules(
    include_inactive: bool = True,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    stmt = select(TrainingModule).order_by(TrainingModule.position, TrainingModule.id)
    if not include_inactive:
        stmt = stmt.where(TrainingModule.is_active.is_(True))
    modules = db.scalars(stmt).all()
    lessons = db.scalars(
        select(TrainingLesson).order_by(TrainingLesson.position, TrainingLesson.id)
    ).all()
    by_module = {}
    for lesson in lessons:
        if include_inactive or lesson.is_active:
            by_module.setdefault(lesson.module_id, []).append(lesson)
    return [training_module_dict(module, by_module.get(module.id, [])) for module in modules]


@app.post("/admin/training/modules", status_code=201)
def admin_create_training_module(
    payload: TrainingModuleCreate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    if db.get(TrainingModule, payload.id):
        raise HTTPException(status_code=409, detail="Module ID already exists")
    position = db.scalar(select(func.max(TrainingModule.position)))
    module = TrainingModule(
        id=payload.id,
        level=payload.level,
        title=payload.title.strip(),
        description=payload.description,
        position=(position + 1) if position is not None else 0,
        is_active=True,
    )
    db.add(module)
    db.commit()
    db.refresh(module)
    return training_module_dict(module, [])


@app.put("/admin/training/modules/{module_id}")
def admin_update_training_module(
    module_id: str,
    payload: TrainingModuleUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    module = db.get(TrainingModule, module_id)
    if module is None:
        raise HTTPException(status_code=404, detail="Module not found")
    values = payload.model_dump(exclude_unset=True)
    if "title" in values:
        if values["title"] is None or not values["title"].strip():
            raise HTTPException(status_code=422, detail="Title is required")
        module.title = values["title"].strip()
    if "description" in values:
        module.description = values["description"] or ""
    if "is_active" in values:
        if values["is_active"] is None:
            raise HTTPException(status_code=422, detail="Invalid active status")
        module.is_active = values["is_active"]
    db.commit()
    db.refresh(module)
    lessons = db.scalars(select(TrainingLesson).where(
        TrainingLesson.module_id == module.id
    ).order_by(TrainingLesson.position)).all()
    return training_module_dict(module, lessons)


@app.delete("/admin/training/modules/{module_id}")
def admin_deactivate_training_module(
    module_id: str,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    module = db.get(TrainingModule, module_id)
    if module is None:
        raise HTTPException(status_code=404, detail="Module not found")
    module.is_active = False
    db.commit()
    return {"message": "Module deactivated", "id": module_id}


@app.post("/admin/training/lessons", status_code=201)
def admin_create_training_lesson(
    payload: TrainingLessonCreate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    module = db.get(TrainingModule, payload.module_id)
    if module is None or not module.is_active:
        raise HTTPException(status_code=404, detail="Active module not found")
    validate_training_answer(payload.answer, payload.options)
    position = db.scalar(select(func.max(TrainingLesson.position)).where(
        TrainingLesson.module_id == module.id
    ))
    next_position = (position + 1) if position is not None else 0
    # Preserve old progress mapping: course_id + lesson_index.
    lesson_id = f"{module.id}:{next_position}"
    lesson = TrainingLesson(
        id=lesson_id,
        module_id=module.id,
        title=payload.title.strip(),
        content=payload.content,
        question=payload.question,
        options_json=json.dumps(payload.options, ensure_ascii=False),
        answer=payload.answer,
        explanation=payload.explanation,
        position=next_position,
        is_active=True,
    )
    db.add(lesson)
    db.commit()
    db.refresh(lesson)
    return training_lesson_dict(lesson)


@app.put("/admin/training/lessons/{lesson_id}")
def admin_update_training_lesson(
    lesson_id: str,
    payload: TrainingLessonUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    lesson = db.get(TrainingLesson, lesson_id)
    if lesson is None:
        raise HTTPException(status_code=404, detail="Lesson not found")
    values = payload.model_dump(exclude_unset=True)
    options = json.loads(lesson.options_json)
    if "options" in values:
        if values["options"] is None:
            raise HTTPException(status_code=422, detail="Options cannot be null")
        options = values["options"]
    answer = values.get("answer", lesson.answer)
    if answer is None:
        raise HTTPException(status_code=422, detail="Answer cannot be null")
    validate_training_answer(answer, options)
    if "title" in values:
        if values["title"] is None or not values["title"].strip():
            raise HTTPException(status_code=422, detail="Title is required")
        lesson.title = values["title"].strip()
    for key in ("content", "question", "explanation"):
        if key in values:
            if values[key] is None:
                raise HTTPException(status_code=422, detail=f"{key} cannot be null")
            setattr(lesson, key, values[key])
    if "is_active" in values:
        if values["is_active"] is None:
            raise HTTPException(status_code=422, detail="Invalid active status")
        lesson.is_active = values["is_active"]
    lesson.options_json = json.dumps(options, ensure_ascii=False)
    lesson.answer = answer
    db.commit()
    db.refresh(lesson)
    return training_lesson_dict(lesson)


@app.delete("/admin/training/lessons/{lesson_id}")
def admin_deactivate_training_lesson(
    lesson_id: str,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    lesson = db.get(TrainingLesson, lesson_id)
    if lesson is None:
        raise HTTPException(status_code=404, detail="Lesson not found")
    lesson.is_active = False
    db.commit()
    return {"message": "Lesson deactivated", "id": lesson_id}

# ==========================================
# USER - ACTIVE TRAINING MODULES AND COURSES
# ==========================================

@app.get("/training/modules")
def user_training_modules(
    user: User = Depends(current_user),
    db: Session = Depends(get_db)
):
    modules = db.scalars(
        select(TrainingModule)
        .where(TrainingModule.is_active.is_(True))
        .order_by(
            TrainingModule.position,
            TrainingModule.id
        )
    ).all()

    lessons = db.scalars(
        select(TrainingLesson)
        .where(TrainingLesson.is_active.is_(True))
        .order_by(
            TrainingLesson.position,
            TrainingLesson.id
        )
    ).all()

    lessons_by_module = {}

    for lesson in lessons:
        try:
            content = json.loads(lesson.content)
            if not isinstance(content, dict):
                content = {"body": lesson.content}
        except (TypeError, ValueError):
            content = {"body": lesson.content}

        try:
            options = json.loads(lesson.options_json)
        except (TypeError, ValueError):
            options = []

        lesson_data = {
            **content,
            "id": lesson.id,
            "title": lesson.title,
            "position": lesson.position,
            "question": lesson.question,
            "options": options,
            "answer": lesson.answer,
            "explanation": lesson.explanation,
        }

        lessons_by_module.setdefault(
            lesson.module_id, []
        ).append(lesson_data)

    return [
        {
            "id": module.id,
            "level": module.level,
            "title": module.title,
            "subtitle": module.description,
            "position": module.position,
            "lessons": lessons_by_module.get(
                module.id, []
            ),
        }
        for module in modules
    ]

# ==========================================
# ADMIN - EXAMS MANAGEMENT
# ==========================================

class AdminExamQuestionCreate(BaseModel):
    level: str
    category: str = Field(min_length=1, max_length=100)
    question: str = Field(min_length=1)
    options: list[str]
    answer: int = Field(ge=0, le=3)
    explanation: str = ""

    @field_validator("level")
    @classmethod
    def validate_level(cls, value):
        if value not in LEVELS:
            raise ValueError("Invalid exam level")
        return value

    @field_validator("options")
    @classmethod
    def validate_options(cls, value):
        if len(value) != 4:
            raise ValueError("Exactly 4 options are required")
        if any(not isinstance(x, str) or not x.strip() for x in value):
            raise ValueError("Options cannot be empty")
        return value


class AdminExamQuestionUpdate(BaseModel):
    level: str | None = None
    category: str | None = Field(default=None, min_length=1, max_length=100)
    question: str | None = Field(default=None, min_length=1)
    options: list[str] | None = None
    answer: int | None = Field(default=None, ge=0, le=3)
    explanation: str | None = None
    is_active: bool | None = None


def exam_question_dict(row: ExamQuestion):
    return {
        "id": row.id,
        "level": row.level,
        "category": row.category,
        "question": row.question,
        "options": json.loads(row.options_json),
        "answer": row.answer,
        "explanation": row.explanation,
        "is_active": row.is_active,
    }


# ------------------------------------------
# GET ALL QUESTIONS
# ------------------------------------------

@app.get("/admin/exams/questions")
def admin_exam_questions(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    questions = db.scalars(
        select(ExamQuestion).order_by(
            ExamQuestion.level,
            ExamQuestion.id
        )
    ).all()

    return [exam_question_dict(q) for q in questions]


# ------------------------------------------
# ADD QUESTION
# ------------------------------------------

@app.post("/admin/exams/questions", status_code=201)
def admin_add_exam_question(
    payload: AdminExamQuestionCreate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    question_id = f"{payload.level}-{secrets.token_hex(8)}"

    new_question = ExamQuestion(
        id=question_id,
        level=payload.level,
        category=payload.category.strip(),
        question=payload.question.strip(),
        options_json=json.dumps(
            payload.options,
            ensure_ascii=False
        ),
        answer=payload.answer,
        explanation=payload.explanation,
        is_active=True,
    )

    db.add(new_question)
    db.commit()
    db.refresh(new_question)

    return exam_question_dict(new_question)


# ------------------------------------------
# EDIT QUESTION
# ------------------------------------------

@app.put("/admin/exams/questions/{question_id}")
def admin_edit_exam_question(
    question_id: str,
    payload: AdminExamQuestionUpdate,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    question = db.get(ExamQuestion, question_id)

    if question is None:
        raise HTTPException(
            status_code=404,
            detail="Question not found"
        )

    values = payload.model_dump(exclude_unset=True)

    if "level" in values:
        if values["level"] not in LEVELS:
            raise HTTPException(
                status_code=422,
                detail="Invalid exam level"
            )
        question.level = values["level"]

    for field in ("category", "question"):
        if field in values:
            value = values[field]
            if not isinstance(value, str) or not value.strip():
                raise HTTPException(
                    status_code=422,
                    detail=f"{field} cannot be empty"
                )
            setattr(question, field, value.strip())

    if "options" in values:
        options = values["options"]
        if (
            not isinstance(options, list)
            or len(options) != 4
            or any(
                not isinstance(x, str) or not x.strip()
                for x in options
            )
        ):
            raise HTTPException(
                status_code=422,
                detail="Exactly 4 nonempty options required"
            )
        question.options_json = json.dumps(
            options,
            ensure_ascii=False
        )

    if "answer" in values:
        if values["answer"] is None:
            raise HTTPException(
                status_code=422,
                detail="Answer cannot be null"
            )
        question.answer = values["answer"]

    if "explanation" in values:
        question.explanation = values["explanation"] or ""

    if "is_active" in values:
        if values["is_active"] is None:
            raise HTTPException(
                status_code=422,
                detail="Invalid active status"
            )
        question.is_active = values["is_active"]

    db.commit()
    db.refresh(question)

    return exam_question_dict(question)


# ------------------------------------------
# DEACTIVATE QUESTION
# ------------------------------------------

@app.delete("/admin/exams/questions/{question_id}")
def admin_delete_exam_question(
    question_id: str,
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    question = db.get(ExamQuestion, question_id)

    if question is None:
        raise HTTPException(
            status_code=404,
            detail="Question not found"
        )

    question.is_active = False
    db.commit()

    return {
        "message": "Question deactivated",
        "id": question_id
    }


# ------------------------------------------
# REAL EXAM RESULTS
# ------------------------------------------

@app.get("/admin/exams/results")
def admin_exam_results(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    rows = db.execute(
        select(ExamAttempt, User)
        .join(User, ExamAttempt.user_id == User.id)
        .order_by(
            ExamAttempt.submitted_at.desc(),
            ExamAttempt.id.desc()
        )
    ).all()

    return [
        {
            "id": attempt.id,
            "userId": user.id,
            "userName": user.full_name,
            "email": user.email,
            "level": attempt.level,
            "correctCount": attempt.correct_count,
            "total": attempt.total,
            "score": attempt.score,
            "passed": attempt.passed,
            "submittedAt": attempt.submitted_at.isoformat(),
        }
        for attempt, user in rows
    ]

# ==========================================
# ADMIN - CERTIFICATES MANAGEMENT
# LIST ALL ISSUED CERTIFICATES
# ==========================================

@app.get("/admin/certificates")
def admin_list_certificates(
    admin: User = Depends(require_admin),
    db: Session = Depends(get_db),
):
    rows = db.execute(
        select(Certificate, User)
        .join(User, Certificate.user_id == User.id)
        .order_by(
            Certificate.issued_at.desc(),
            Certificate.id.desc()
        )
    ).all()

    return [
        {
            "id": cert.id,
            "code": cert.code,
            "userId": user.id,
            "name": user.full_name,
            "email": user.email,
            "level": cert.level,
            "issuedAt": cert.issued_at.isoformat(),
        }
        for cert, user in rows
    ]
