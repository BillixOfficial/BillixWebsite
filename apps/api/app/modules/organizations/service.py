import logging
from datetime import UTC, timedelta

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import Settings
from app.core.db import utcnow
from app.core.email import EmailMessage
from app.modules.contact.service import new_reference
from app.modules.organizations.models import OrganizationInquiry
from app.modules.organizations.schemas import OrganizationInquiryIn

log = logging.getLogger("app.organizations")

# A double click or a resubmitted form returns the first reference instead of a duplicate.
DUPLICATE_WINDOW = timedelta(hours=24)

SERVICE_LABELS = {
    "workshops": "Community workshops",
    "financial-readiness-pilot": "Household Financial Readiness Pilot",
    "curriculum-licensing": "Curriculum licensing",
    "sponsored-programs": "Sponsored community programs",
    "utility-assistance": "Utility assistance solutions",
    "staff-training": "Staff training",
    "partnership": "General partnership inquiry",
    "other": "Other",
}
REQUEST_LABELS = {
    "information": "Information",
    "consultation": "Consultation call",
    "proposal": "Written proposal",
    "demonstration": "Demonstration",
    "materials": "Sample materials",
}
UTM_FIELDS = ("utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term")


def find_recent_duplicate(db: Session, data: OrganizationInquiryIn) -> OrganizationInquiry | None:
    return db.scalar(
        select(OrganizationInquiry)
        .where(
            OrganizationInquiry.email == data.email,
            OrganizationInquiry.service == data.service,
            OrganizationInquiry.message == data.message,
            OrganizationInquiry.created_at >= utcnow() - DUPLICATE_WINDOW,
        )
        .order_by(OrganizationInquiry.created_at)
        .limit(1)
    )


def create(
    db: Session, settings: Settings, data: OrganizationInquiryIn, ip_hash: str | None
) -> tuple[OrganizationInquiry, EmailMessage | None]:
    duplicate = find_recent_duplicate(db, data)
    if duplicate is not None:
        log.info(
            "organization_inquiry_duplicate",
            extra={"reference": duplicate.reference, "service": duplicate.service},
        )
        return duplicate, None

    row = OrganizationInquiry(
        reference=new_reference(),
        full_name=data.full_name,
        organization=data.organization,
        email=data.email,
        job_title=data.job_title,
        phone=data.phone,
        organization_type=data.organization_type,
        service=data.service,
        request_type=data.request_type,
        participants=data.participants,
        timeline=data.timeline,
        delivery_format=data.delivery_format,
        state=data.state,
        availability=data.availability,
        message=data.message,
        source_path=data.source_path,
        landing_path=data.landing_path,
        referrer_host=data.referrer_host,
        utm_source=data.utm_source,
        utm_medium=data.utm_medium,
        utm_campaign=data.utm_campaign,
        utm_content=data.utm_content,
        utm_term=data.utm_term,
        status="new",
        ip_hash=ip_hash,
    )
    db.add(row)
    db.commit()
    log.info(
        "organization_inquiry_created", extra={"reference": row.reference, "service": row.service}
    )

    if not settings.contact_inbox:
        log.warning("contact_inbox_not_configured", extra={"reference": row.reference})
        return row, None
    notify = EmailMessage(
        to=settings.contact_inbox,
        subject=(
            f"[Billix organizations · {SERVICE_LABELS[row.service]}] {row.reference} · "
            f"{row.organization[:80]}"
        ),
        text=notification_text(row),
        reply_to=row.email,
        tags={"kind": "organization_inquiry"},
    )
    return row, notify


def _line(label: str, value: str | None) -> str:
    return f"{label}: {value}\n" if value else ""


def notification_text(row: OrganizationInquiry) -> str:
    campaign = " ".join(f"{k}={getattr(row, k)}" for k in UTM_FIELDS if getattr(row, k))
    received = row.created_at.astimezone(UTC).isoformat(timespec="milliseconds")
    return (
        f"New organization inquiry {row.reference}\n"
        + _line("Request", REQUEST_LABELS[row.request_type])
        + _line("Service", SERVICE_LABELS[row.service])
        + "\n"
        + _line("Name", row.full_name)
        + _line("Title", row.job_title)
        + _line("Organization", row.organization)
        + _line("Organization type", row.organization_type)
        + _line("Email", row.email)
        + _line("Phone", row.phone)
        + _line("State", row.state)
        + _line("Participants", row.participants)
        + _line("Timeline", row.timeline)
        + _line("Delivery", row.delivery_format)
        + _line("Meeting availability", row.availability)
        + f"\nMessage:\n{row.message}\n\n"
        + _line("Page", row.source_path)
        + _line("Landing page", row.landing_path)
        + _line("Referrer", row.referrer_host)
        + _line("Campaign", campaign)
        + _line("Received", received.replace("+00:00", "Z"))
    )
