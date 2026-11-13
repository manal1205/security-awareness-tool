
from datetime import datetime, timezone

from sqlalchemy import (
    String,
    Integer,
    ForeignKey,
    DateTime,
    Boolean,
    UniqueConstraint,
    Text,
)

from sqlalchemy.orm import Mapped, mapped_column
from database import Base


# ==========================================
# USER MODEL
# ==========================================

class User(Base):
    __tablename__ = "users"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        index=True
    )

    full_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        index=True,
        nullable=False
    )

    hashed_password: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )

    # Le rôle est géré par le backend.
    role: Mapped[str] = mapped_column(
        String(20),
        default="user",
        nullable=False
    )

    professional_position: Mapped[str | None] = mapped_column(
        String(30),
        nullable=True
    )

    date_of_birth: Mapped[str | None] = mapped_column(
        String(10),
        nullable=True
    )

    phone_number: Mapped[str | None] = mapped_column(
        String(25),
        nullable=True
    )

    # Gestion du statut du compte
    # Pending : en attente de validation
    # Active : compte approuvé
    # Inactive : compte désactivé
    # Rejected : inscription refusée
    status: Mapped[str] = mapped_column(
        String(20),
        default="Pending",
        nullable=False
    )


# ==========================================
# LESSON PROGRESS MODEL
# ==========================================

class LessonProgress(Base):
    __tablename__ = "lesson_progress"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "course_id",
            "lesson_index",
            name="uq_user_lesson"
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey(
            "users.id",
            ondelete="CASCADE"
        ),
        nullable=False,
        index=True
    )

    course_id: Mapped[str] = mapped_column(
        String(80),
        nullable=False
    )

    lesson_index: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    completed_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )


# ==========================================
# EXAM ATTEMPT MODEL
# ==========================================

class ExamAttempt(Base):
    __tablename__ = "exam_attempts"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey(
            "users.id",
            ondelete="CASCADE"
        ),
        nullable=False,
        index=True
    )

    level: Mapped[str] = mapped_column(
        String(20),
        nullable=False
    )

    correct_count: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    total: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    score: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    passed: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False
    )

    submitted_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False
    )


# ==========================================
# USER INVITATION MODEL
# ==========================================

class UserInvitation(Base):
    __tablename__ = "user_invitations"

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True
    )

    full_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )

    email: Mapped[str] = mapped_column(
        String(255),
        nullable=False,
        index=True
    )

    professional_position: Mapped[str] = mapped_column(
        String(30),
        default="employee",
        nullable=False
    )

    token_hash: Mapped[str] = mapped_column(
        String(64),
        unique=True,
        nullable=False
    )

    expires_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False
    )

    used_at: Mapped[datetime | None] = mapped_column(
        DateTime(timezone=True),
        nullable=True
    )


# ==========================================
# TRAINING MODULE MODEL
# ==========================================

class TrainingModule(Base):
    __tablename__ = "training_modules"

    id: Mapped[str] = mapped_column(
        String(80),
        primary_key=True
    )

    level: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        index=True
    )

    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False
    )

    description: Mapped[str] = mapped_column(
        Text,
        default="",
        nullable=False
    )

    position: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )


# ==========================================
# TRAINING LESSON MODEL
# ==========================================

class TrainingLesson(Base):
    __tablename__ = "training_lessons"

    id: Mapped[str] = mapped_column(
        String(80),
        primary_key=True
    )

    module_id: Mapped[str] = mapped_column(
        ForeignKey("training_modules.id"),
        nullable=False,
        index=True
    )

    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False
    )

    content: Mapped[str] = mapped_column(
        Text,
        default="",
        nullable=False
    )

    question: Mapped[str] = mapped_column(
        Text,
        default="",
        nullable=False
    )

    options_json: Mapped[str] = mapped_column(
        Text,
        default="[]",
        nullable=False
    )

    answer: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False
    )

    explanation: Mapped[str] = mapped_column(
        Text,
        default="",
        nullable=False
    )

    position: Mapped[int] = mapped_column(
        Integer,
        default=0,
        nullable=False
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )

# ==========================================
# EXAM QUESTION MODEL
# ==========================================

class ExamQuestion(Base):
    __tablename__ = "exam_questions"

    id: Mapped[str] = mapped_column(
        String(80),
        primary_key=True
    )

    level: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
        index=True
    )

    category: Mapped[str] = mapped_column(
        String(100),
        default="CYBERSECURITY",
        nullable=False
    )

    question: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    options_json: Mapped[str] = mapped_column(
        Text,
        nullable=False
    )

    answer: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )

    explanation: Mapped[str] = mapped_column(
        Text,
        default="",
        nullable=False
    )

    is_active: Mapped[bool] = mapped_column(
        Boolean,
        default=True,
        nullable=False
    )
