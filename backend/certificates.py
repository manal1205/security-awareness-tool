
"""Certificate issuance, premium PDF and public verification."""

from datetime import datetime, timezone
from html import escape
from io import BytesIO
import os
import uuid

import qrcode

from fastapi import APIRouter, Depends, HTTPException, Request
from fastapi.responses import StreamingResponse, HTMLResponse

from sqlalchemy import (
    Integer,
    String,
    DateTime,
    ForeignKey,
    UniqueConstraint,
    select,
)
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Mapped, mapped_column, Session

from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.utils import ImageReader

from database import Base, get_db
from models import User, ExamAttempt
from security import verify_access_token


# =====================================================
# CERTIFICATE LEVELS
# =====================================================

LEVEL_TITLES = {
    "beginner": "Cybersecurity Awareness Foundation",
    "intermediate": "Cybersecurity Awareness Practitioner",
    "advanced": "Advanced Cybersecurity Awareness Specialist",
}

LEVEL_LABELS = {
    "beginner": "FOUNDATION LEVEL",
    "intermediate": "PRACTITIONER LEVEL",
    "advanced": "SPECIALIST LEVEL",
}


# =====================================================
# DATABASE MODEL
# =====================================================

class Certificate(Base):
    __tablename__ = "certificates"

    __table_args__ = (
        UniqueConstraint(
            "user_id",
            "level",
            name="uq_certificate_user_level",
        ),
    )

    id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
    )

    user_id: Mapped[int] = mapped_column(
        ForeignKey("users.id"),
        index=True,
        nullable=False,
    )

    level: Mapped[str] = mapped_column(
        String(20),
        nullable=False,
    )

    code: Mapped[str] = mapped_column(
        String(40),
        unique=True,
        index=True,
        nullable=False,
    )

    exam_attempt_id: Mapped[int] = mapped_column(
        ForeignKey("exam_attempts.id"),
        nullable=False,
    )

    issued_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        default=lambda: datetime.now(timezone.utc),
        nullable=False,
    )


router = APIRouter(
    prefix="/certificates",
    tags=["Certificates"],
)


# =====================================================
# AUTHENTICATION
# =====================================================

def current_user(
    user_id: int = Depends(verify_access_token),
    db: Session = Depends(get_db),
) -> User:

    user = db.get(User, user_id)

    if not user:
        raise HTTPException(
            status_code=401,
            detail="User not found",
        )

    return user


# =====================================================
# SERIALIZATION
# =====================================================

def serialize(
    cert: Certificate,
    db: Session,
    request: Request,
) -> dict:

    attempt = db.get(
        ExamAttempt,
        cert.exam_attempt_id,
    )

    base = os.environ.get(
        "CERTIFICATE_PUBLIC_BASE_URL",
        str(request.base_url).rstrip("/"),
    ).rstrip("/")

    return {
        "code": cert.code,
        "level": cert.level,
        "title": LEVEL_TITLES[cert.level],
        "score": attempt.score if attempt else None,
        "issuedAt": cert.issued_at.isoformat(),
        "verifyUrl": (
            f"{base}/certificates/verify/{cert.code}"
        ),
    }


# =====================================================
# LIST MY CERTIFICATES
# =====================================================

@router.get("/me")
def list_mine(
    request: Request,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):

    certificates = db.scalars(
        select(Certificate).where(
            Certificate.user_id == user.id
        )
    ).all()

    return [
        serialize(cert, db, request)
        for cert in certificates
    ]


# =====================================================
# ISSUE CERTIFICATE
# =====================================================

@router.post("/issue/{level}")
def issue_certificate(
    level: str,
    request: Request,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):

    if level not in LEVEL_TITLES:
        raise HTTPException(
            status_code=404,
            detail="Unknown level",
        )

    existing = db.scalar(
        select(Certificate).where(
            Certificate.user_id == user.id,
            Certificate.level == level,
        )
    )

    if existing:
        return serialize(existing, db, request)

    # The server checks the actual saved exam result.
    attempt = db.scalar(
        select(ExamAttempt)
        .where(
            ExamAttempt.user_id == user.id,
            ExamAttempt.level == level,
            ExamAttempt.passed.is_(True),
        )
        .order_by(
            ExamAttempt.score.desc(),
            ExamAttempt.id.asc(),
        )
    )

    if not attempt:
        raise HTTPException(
            status_code=403,
            detail="You must pass this level exam first",
        )

    certificate = Certificate(
        user_id=user.id,
        level=level,
        code=f"SAT-{uuid.uuid4().hex.upper()}",
        exam_attempt_id=attempt.id,
    )

    db.add(certificate)

    try:
        db.commit()

    except IntegrityError:
        db.rollback()

        existing = db.scalar(
            select(Certificate).where(
                Certificate.user_id == user.id,
                Certificate.level == level,
            )
        )

        if existing:
            return serialize(existing, db, request)

        raise

    db.refresh(certificate)

    return serialize(certificate, db, request)


# =====================================================
# PUBLIC CERTIFICATE VERIFICATION
# =====================================================

@router.get(
    "/verify/{code}",
    response_class=HTMLResponse,
)
def verify_certificate(
    code: str,
    db: Session = Depends(get_db),
):

    cert = db.scalar(
        select(Certificate).where(
            Certificate.code == code
        )
    )

    if not cert:
        raise HTTPException(
            status_code=404,
            detail="Certificate not found",
        )

    user = db.get(User, cert.user_id)

    name = escape(
        user.full_name if user else "Unknown learner"
    )

    title = escape(LEVEL_TITLES[cert.level])
    certificate_code = escape(cert.code)

    issued = cert.issued_at.strftime("%d %B %Y")

    return f"""
<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport"
      content="width=device-width, initial-scale=1">

<title>Certificate Verification</title>

<style>
* {{
  box-sizing: border-box;
}}

body {{
  margin: 0;
  min-height: 100vh;
  display: grid;
  place-items: center;
  padding: 20px;
  background: #edf3fc;
  font-family: Arial, sans-serif;
  color: #142846;
}}

main {{
  width: min(560px, 100%);
  background: white;
  border: 1px solid #dbe5f5;
  border-radius: 20px;
  padding: 36px;
  box-shadow: 0 20px 55px #14284615;
}}

.brand {{
  font-size: 12px;
  color: #2563eb;
  font-weight: bold;
  letter-spacing: 2px;
}}

h1 {{
  margin: 20px 0;
  font-size: 29px;
  color: #10284e;
}}

.badge {{
  display: inline-block;
  padding: 9px 14px;
  background: #e7f8ee;
  color: #147a47;
  border-radius: 30px;
  font-weight: bold;
  font-size: 13px;
}}

dl {{
  margin-top: 30px;
}}

dt {{
  color: #8090a8;
  font-size: 12px;
  margin-top: 18px;
}}

dd {{
  margin: 6px 0;
  color: #122b4c;
  font-size: 15px;
  font-weight: bold;
  overflow-wrap: anywhere;
}}

.note {{
  border-top: 1px solid #e7edf6;
  margin-top: 30px;
  padding-top: 18px;
  color: #7d8ca4;
  font-size: 12px;
  line-height: 1.7;
}}
</style>
</head>

<body>
<main>

  <div class="brand">
    SECURITY AWARENESS TOOL
  </div>

  <h1>Certificate Verification</h1>

  <span class="badge">
    &#10003; VERIFIED CERTIFICATE
  </span>

  <dl>
    <dt>LEARNER NAME</dt>
    <dd>{name}</dd>

    <dt>ACHIEVEMENT</dt>
    <dd>{title}</dd>

    <dt>CERTIFICATE NUMBER</dt>
    <dd>{certificate_code}</dd>

    <dt>DATE OF ISSUE</dt>
    <dd>{issued}</dd>
  </dl>

  <p class="note">
    This certificate is verified against the
    Security Awareness Tool database.
    It is an educational platform-issued
    completion certificate, not an external
    professional accreditation.
  </p>

</main>
</body>
</html>
"""


# =====================================================
# PREMIUM PDF DESIGN HELPERS
# =====================================================

NAVY = HexColor("#10264B")
DARK_NAVY = HexColor("#0C1B36")
BLUE = HexColor("#2563EB")
ROYAL = HexColor("#1D4ED8")
GOLD = HexColor("#C6A05C")
LIGHT_GOLD = HexColor("#E9D9B9")
MUTED = HexColor("#7586A1")
PALE = HexColor("#F7F9FD")
WHITE = HexColor("#FFFFFF")
LINE = HexColor("#DCE5F3")


def draw_centered_fit(
    pdf,
    text,
    y,
    max_width,
    font="Helvetica-Bold",
    preferred_size=25,
    minimum_size=12,
):
    """Keep long text inside the certificate borders."""

    size = preferred_size

    while size > minimum_size:
        if pdf.stringWidth(text, font, size) <= max_width:
            break
        size -= 0.5

    pdf.setFont(font, size)
    pdf.drawCentredString(
        pdf._pagesize[0] / 2,
        y,
        text,
    )


def draw_shield(pdf, cx, cy, size=38):
    """Vector shield icon — no external image needed."""

    pdf.saveState()

    pdf.setStrokeColor(GOLD)
    pdf.setLineWidth(2.3)
    pdf.setFillColor(WHITE)

    path = pdf.beginPath()

    path.moveTo(cx, cy + size * 0.5)
    path.lineTo(cx + size * 0.38, cy + size * 0.34)
    path.lineTo(cx + size * 0.33, cy - size * 0.12)

    path.curveTo(
        cx + size * 0.28,
        cy - size * 0.33,
        cx + size * 0.12,
        cy - size * 0.48,
        cx,
        cy - size * 0.57,
    )

    path.curveTo(
        cx - size * 0.12,
        cy - size * 0.48,
        cx - size * 0.28,
        cy - size * 0.33,
        cx - size * 0.33,
        cy - size * 0.12,
    )

    path.lineTo(cx - size * 0.38, cy + size * 0.34)
    path.close()

    pdf.drawPath(path, stroke=1, fill=1)

    pdf.setStrokeColor(BLUE)
    pdf.setLineWidth(2)

    pdf.line(
        cx - size * 0.12,
        cy - size * 0.03,
        cx - size * 0.01,
        cy - size * 0.15,
    )

    pdf.line(
        cx - size * 0.01,
        cy - size * 0.15,
        cx + size * 0.18,
        cy + size * 0.12,
    )

    pdf.restoreState()


def draw_corner(pdf, x, y, horizontal, vertical):
    """Small elegant gold corner ornament."""

    pdf.saveState()

    pdf.setStrokeColor(GOLD)
    pdf.setLineWidth(2)

    pdf.line(
        x,
        y,
        x + horizontal * 32,
        y,
    )

    pdf.line(
        x,
        y,
        x,
        y + vertical * 32,
    )

    pdf.setFillColor(GOLD)
    pdf.circle(
        x + horizontal * 40,
        y,
        2,
        stroke=0,
        fill=1,
    )

    pdf.circle(
        x,
        y + vertical * 40,
        2,
        stroke=0,
        fill=1,
    )

    pdf.restoreState()


def draw_divider(pdf, center_x, y, width=250):
    """Gold and blue ornamental divider."""

    pdf.saveState()

    pdf.setStrokeColor(LIGHT_GOLD)
    pdf.setLineWidth(0.9)

    pdf.line(
        center_x - width / 2,
        y,
        center_x - 13,
        y,
    )

    pdf.line(
        center_x + 13,
        y,
        center_x + width / 2,
        y,
    )

    pdf.setFillColor(GOLD)

    path = pdf.beginPath()
    path.moveTo(center_x, y + 5)
    path.lineTo(center_x + 6, y)
    path.lineTo(center_x, y - 5)
    path.lineTo(center_x - 6, y)
    path.close()

    pdf.drawPath(path, stroke=0, fill=1)

    pdf.restoreState()


def draw_info_box(pdf, x, y, width, label, value):
    """Rounded information card."""

    pdf.saveState()

    pdf.setFillColor(PALE)
    pdf.setStrokeColor(LINE)

    pdf.roundRect(
        x,
        y,
        width,
        54,
        10,
        stroke=1,
        fill=1,
    )

    pdf.setFillColor(MUTED)
    pdf.setFont("Helvetica-Bold", 8)

    pdf.drawCentredString(
        x + width / 2,
        y + 34,
        label,
    )

    pdf.setFillColor(NAVY)
    pdf.setFont("Helvetica-Bold", 12)

    pdf.drawCentredString(
        x + width / 2,
        y + 15,
        str(value),
    )

    pdf.restoreState()


# =====================================================
# DOWNLOAD PREMIUM PDF
# =====================================================

@router.get("/{code}/pdf")
def download_certificate(
    code: str,
    request: Request,
    user: User = Depends(current_user),
    db: Session = Depends(get_db),
):

    cert = db.scalar(
        select(Certificate).where(
            Certificate.code == code,
        )
    )

    if cert and cert.user_id != user.id and user.role != "admin":
        raise HTTPException(
            status_code=403,
            detail="Access denied",
        )

    if not cert:
        raise HTTPException(
            status_code=404,
            detail="Certificate not found",
        )

    recipient = db.get(User, cert.user_id)

    if not recipient:
        raise HTTPException(
            status_code=404,
            detail="Certificate owner not found",
        )

    attempt = db.get(
        ExamAttempt,
        cert.exam_attempt_id,
    )

    data = serialize(cert, db, request)

    buffer = BytesIO()
    width, height = landscape(A4)

    pdf = canvas.Canvas(
        buffer,
        pagesize=(width, height),
    )

    pdf.setTitle(
        f"Certificate of Completion - {cert.level.title()}"
    )

    pdf.setAuthor("Security Awareness Tool")

    cx = width / 2

    # -------------------------------------------------
    # 1. BACKGROUND
    # -------------------------------------------------

    pdf.setFillColor(WHITE)
    pdf.rect(
        0, 0,
        width, height,
        stroke=0,
        fill=1,
    )

    # Decorative navy top band
    pdf.setFillColor(DARK_NAVY)
    pdf.rect(
        0,
        height - 20,
        width,
        20,
        stroke=0,
        fill=1,
    )

    # Thin gold top accent
    pdf.setFillColor(GOLD)
    pdf.rect(
        0,
        height - 24,
        width,
        4,
        stroke=0,
        fill=1,
    )

    # Bottom navy band
    pdf.setFillColor(DARK_NAVY)
    pdf.rect(
        0,
        0,
        width,
        17,
        stroke=0,
        fill=1,
    )

    # -------------------------------------------------
    # 2. PREMIUM BORDER
    # -------------------------------------------------

    pdf.setStrokeColor(NAVY)
    pdf.setLineWidth(2.2)

    pdf.rect(
        25,
        28,
        width - 50,
        height - 68,
        stroke=1,
        fill=0,
    )

    pdf.setStrokeColor(LIGHT_GOLD)
    pdf.setLineWidth(0.8)

    pdf.rect(
        33,
        36,
        width - 66,
        height - 84,
        stroke=1,
        fill=0,
    )

    draw_corner(pdf, 45, height - 63, 1, -1)
    draw_corner(pdf, width - 45, height - 63, -1, -1)
    draw_corner(pdf, 45, 48, 1, 1)
    draw_corner(pdf, width - 45, 48, -1, 1)

    # -------------------------------------------------
    # 3. EMBLEM / MEDALLION
    # -------------------------------------------------

    emblem_y = height - 94

    pdf.setFillColor(PALE)
    pdf.setStrokeColor(LIGHT_GOLD)
    pdf.setLineWidth(1.4)

    pdf.circle(
        cx,
        emblem_y,
        32,
        stroke=1,
        fill=1,
    )

    pdf.setStrokeColor(GOLD)
    pdf.setLineWidth(0.8)

    pdf.circle(
        cx,
        emblem_y,
        27,
        stroke=1,
        fill=0,
    )

    draw_shield(
        pdf,
        cx,
        emblem_y,
        size=39,
    )

    # -------------------------------------------------
    # 4. PLATFORM NAME
    # -------------------------------------------------

    pdf.setFillColor(NAVY)
    pdf.setFont("Helvetica-Bold", 11)

    pdf.drawCentredString(
        cx,
        height - 147,
        "SECURITY AWARENESS TOOL",
    )

    pdf.setFillColor(GOLD)
    pdf.setFont("Helvetica-Bold", 8)

    pdf.drawCentredString(
        cx,
        height - 164,
        "CYBERSECURITY EDUCATION & AWARENESS",
    )

    # -------------------------------------------------
    # 5. MAIN TITLE
    # -------------------------------------------------

    pdf.setFillColor(NAVY)

    draw_centered_fit(
        pdf,
        "CERTIFICATE OF COMPLETION",
        height - 211,
        max_width=width - 120,
        preferred_size=29,
    )

    draw_divider(
        pdf,
        cx,
        height - 226,
        width=290,
    )

    # -------------------------------------------------
    # 6. RECIPIENT
    # -------------------------------------------------

    pdf.setFillColor(MUTED)
    pdf.setFont("Helvetica", 12)

    pdf.drawCentredString(
        cx,
        height - 254,
        "This certificate is proudly presented to",
    )

    pdf.setFillColor(NAVY)

    draw_centered_fit(
        pdf,
        recipient.full_name,
        height - 301,
        max_width=width - 165,
        preferred_size=32,
        minimum_size=14,
    )

    # Underline beneath learner name
    pdf.setStrokeColor(GOLD)
    pdf.setLineWidth(1.4)

    pdf.line(
        cx - 137,
        height - 313,
        cx + 137,
        height - 313,
    )

    # -------------------------------------------------
    # 7. ACHIEVEMENT
    # -------------------------------------------------

    pdf.setFillColor(MUTED)
    pdf.setFont("Helvetica", 11)

    pdf.drawCentredString(
        cx,
        height - 339,
        "For successfully completing the assessment in",
    )

    pdf.setFillColor(BLUE)

    draw_centered_fit(
        pdf,
        LEVEL_TITLES[cert.level],
        height - 374,
        max_width=width - 145,
        preferred_size=21,
        minimum_size=12,
    )

    pdf.setFillColor(GOLD)
    pdf.setFont("Helvetica-Bold", 9)

    pdf.drawCentredString(
        cx,
        height - 393,
        LEVEL_LABELS[cert.level],
    )

    # -------------------------------------------------
    # 8. SCORE AND DATE CARDS
    # -------------------------------------------------

    score = (
        f"{attempt.score}%"
        if attempt is not None
        else "N/A"
    )

    issue_date = cert.issued_at.strftime(
        "%d %B %Y"
    )

    box_width = 175
    gap = 17

    start_x = cx - box_width - gap / 2

    draw_info_box(
        pdf,
        start_x,
        115,
        box_width,
        "ASSESSMENT SCORE",
        score,
    )

    draw_info_box(
        pdf,
        cx + gap / 2,
        115,
        box_width,
        "DATE OF ISSUE",
        issue_date,
    )

    # -------------------------------------------------
    # 9. CERTIFICATE NUMBER
    # -------------------------------------------------

    pdf.setFillColor(MUTED)
    pdf.setFont("Helvetica-Bold", 8)

    pdf.drawString(
        70,
        86,
        "CERTIFICATE ID",
    )

    pdf.setFillColor(NAVY)
    pdf.setFont("Helvetica", 8)

    pdf.drawString(
        70,
        72,
        cert.code,
    )

    # -------------------------------------------------
    # 10. QR CODE VERIFICATION
    # -------------------------------------------------

    qr = qrcode.QRCode(
        box_size=5,
        border=2,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
    )

    qr.add_data(
        data["verifyUrl"]
    )

    qr.make(fit=True)

    qr_image = qr.make_image(
        fill_color="black",
        back_color="white",
    ).convert("RGB")

    qr_x = width - 157
    qr_y = 65
    qr_size = 90

    pdf.setFillColor(WHITE)
    pdf.setStrokeColor(LIGHT_GOLD)
    pdf.setLineWidth(1)

    pdf.roundRect(
        qr_x - 7,
        qr_y - 7,
        qr_size + 14,
        qr_size + 26,
        9,
        stroke=1,
        fill=1,
    )

    pdf.drawImage(
        ImageReader(qr_image),
        qr_x,
        qr_y + 7,
        qr_size,
        qr_size,
    )

    pdf.setFont("Helvetica-Bold", 7)
    pdf.setFillColor(NAVY)

    pdf.drawCentredString(
        qr_x + qr_size / 2,
        qr_y,
        "SCAN TO VERIFY",
    )

    # -------------------------------------------------
    # 11. SMALL FOOTER
    # -------------------------------------------------

    pdf.setFillColor(MUTED)
    pdf.setFont("Helvetica", 7)

    pdf.drawCentredString(
        cx,
        48,
        "Issued by Security Awareness Tool",
    )

    pdf.setFont("Helvetica", 6.6)

    pdf.drawCentredString(
        cx,
        37,
        "Educational completion certificate - not an external professional accreditation.",
    )

    # -------------------------------------------------
    # SAVE PDF
    # -------------------------------------------------

    pdf.showPage()
    pdf.save()

    buffer.seek(0)

    return StreamingResponse(
        buffer,
        media_type="application/pdf",
        headers={
            "Content-Disposition": (
                f'attachment; filename="{cert.code}.pdf"'
            )
        },
    )
