from sqlalchemy import Index, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.db import TimestampedBase, check_in, str_enum

# Same allowlists as supabase/functions/api (organizationInquiry) and apps/web/src/lib/inquiry.ts.
SERVICES = (
    "workshops",
    "financial-readiness-pilot",
    "curriculum-licensing",
    "sponsored-programs",
    "utility-assistance",
    "staff-training",
    "partnership",
    "other",
)
REQUEST_TYPES = ("information", "consultation", "proposal", "demonstration", "materials")
ORGANIZATION_TYPES = (
    "bank-credit-union",
    "nonprofit",
    "housing",
    "workforce",
    "government",
    "utility",
    "education",
    "corporate-sponsor",
    "other",
)
PARTICIPANT_RANGES = ("under-25", "25-100", "100-500", "500-plus", "unsure")
TIMELINES = ("within-3-months", "3-6-months", "6-12-months", "exploring")
DELIVERY_FORMATS = ("virtual", "in-person", "hybrid", "organization-led", "unsure")
INQUIRY_STATUSES = ("new", "contacted", "qualified", "proposal", "won", "lost", "closed")


class OrganizationInquiry(TimestampedBase):
    """Institutional inquiry from /organizations/contact (business contact details only)."""

    __tablename__ = "organization_inquiries"
    __table_args__ = (
        check_in("service", SERVICES),
        check_in("request_type", REQUEST_TYPES),
        check_in("organization_type", ORGANIZATION_TYPES, nullable=True),
        check_in("participants", PARTICIPANT_RANGES, nullable=True),
        check_in("timeline", TIMELINES, nullable=True),
        check_in("delivery_format", DELIVERY_FORMATS, nullable=True),
        check_in("status", INQUIRY_STATUSES),
        Index("ix_organization_inquiries_created_at", "created_at"),
    )

    reference: Mapped[str] = mapped_column(String(16), unique=True)
    full_name: Mapped[str] = mapped_column(String(120))
    organization: Mapped[str] = mapped_column(String(160))
    email: Mapped[str] = mapped_column(String(254), index=True)
    job_title: Mapped[str | None] = mapped_column(String(120))
    phone: Mapped[str | None] = mapped_column(String(40))
    organization_type: Mapped[str | None] = mapped_column(str_enum(*ORGANIZATION_TYPES, length=32))
    service: Mapped[str] = mapped_column(str_enum(*SERVICES, length=32), index=True)
    request_type: Mapped[str] = mapped_column(str_enum(*REQUEST_TYPES, length=16))
    participants: Mapped[str | None] = mapped_column(str_enum(*PARTICIPANT_RANGES, length=16))
    timeline: Mapped[str | None] = mapped_column(str_enum(*TIMELINES, length=16))
    delivery_format: Mapped[str | None] = mapped_column(str_enum(*DELIVERY_FORMATS, length=20))
    state: Mapped[str | None] = mapped_column(String(2))
    availability: Mapped[str | None] = mapped_column(String(300))
    message: Mapped[str] = mapped_column(Text)
    # Attribution, filled in by the site (never personal data).
    source_path: Mapped[str | None] = mapped_column(String(200))
    landing_path: Mapped[str | None] = mapped_column(String(200))
    referrer_host: Mapped[str | None] = mapped_column(String(100))
    utm_source: Mapped[str | None] = mapped_column(String(100))
    utm_medium: Mapped[str | None] = mapped_column(String(100))
    utm_campaign: Mapped[str | None] = mapped_column(String(100))
    utm_content: Mapped[str | None] = mapped_column(String(100))
    utm_term: Mapped[str | None] = mapped_column(String(100))
    status: Mapped[str] = mapped_column(
        str_enum(*INQUIRY_STATUSES, length=16),
        default="new",
        index=True,
    )
    ip_hash: Mapped[str | None] = mapped_column(String(64))
