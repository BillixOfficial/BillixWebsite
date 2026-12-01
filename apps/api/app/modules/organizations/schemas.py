import re
from typing import Annotated, Any, Literal

from pydantic import AfterValidator, BeforeValidator, StringConstraints, model_validator

from app.core.validation import Email, Honeypot, ShortName, StateCode, StrictModel

Service = Literal[
    "workshops",
    "financial-readiness-pilot",
    "curriculum-licensing",
    "sponsored-programs",
    "utility-assistance",
    "staff-training",
    "partnership",
    "other",
]
RequestType = Literal["information", "consultation", "proposal", "demonstration", "materials"]
OrganizationType = Literal[
    "bank-credit-union",
    "nonprofit",
    "housing",
    "workforce",
    "government",
    "utility",
    "education",
    "corporate-sponsor",
    "other",
]
Participants = Literal["under-25", "25-100", "100-500", "500-plus", "unsure"]
Timeline = Literal["within-3-months", "3-6-months", "6-12-months", "exploring"]
DeliveryFormat = Literal["virtual", "in-person", "hybrid", "organization-led", "unsure"]

PHONE_RE = re.compile(r"^[0-9+().\-\s xX]{7,40}$")
PATH_RE = re.compile(r"^/[A-Za-z0-9\-._~/]{0,199}$")
HOST_RE = re.compile(r"^[a-z0-9.-]{1,100}$")
UTM_RE = re.compile(r"^[A-Za-z0-9._\-+ ]{1,100}$")

# Empty selects and inputs arrive as "" from some clients: treat them as not provided.
BLANK_MEANS_MISSING = frozenset(
    [
        "organization_type",
        "participants",
        "timeline",
        "delivery_format",
        "request_type",
        "state",
        "phone",
        "job_title",
        "availability",
    ]
)


def _one_line(v: str) -> str:
    return re.sub(r"\s+", " ", v)


def _phone(v: str) -> str:
    if not PHONE_RE.fullmatch(v):
        raise ValueError("enter a valid phone number")
    return v


def _empty_to_none(v: str) -> str | None:
    return v or None


def _attribution(pattern: re.Pattern[str]) -> BeforeValidator:
    """Attribution is filled in by the site, so a bad value is dropped, never a 422."""

    def clean(v: object) -> str | None:
        if isinstance(v, str) and pattern.fullmatch(v.strip()):
            return v.strip()
        return None

    return BeforeValidator(clean)


OneLine120 = Annotated[ShortName, AfterValidator(_one_line)]
OneLine160 = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=1, max_length=160),
    AfterValidator(_one_line),
]
Phone = Annotated[
    str,
    StringConstraints(strip_whitespace=True, min_length=1, max_length=40),
    AfterValidator(_phone),
]
Availability = Annotated[
    str, StringConstraints(strip_whitespace=True, max_length=300), AfterValidator(_empty_to_none)
]
Message = Annotated[str, StringConstraints(strip_whitespace=True, min_length=10, max_length=4000)]
PathValue = Annotated[str | None, _attribution(PATH_RE)]
HostValue = Annotated[str | None, _attribution(HOST_RE)]
UtmValue = Annotated[str | None, _attribution(UTM_RE)]


class OrganizationInquiryIn(StrictModel):
    full_name: OneLine120
    organization: OneLine160
    email: Email
    service: Service
    request_type: RequestType = "information"
    job_title: OneLine120 | None = None
    phone: Phone | None = None
    organization_type: OrganizationType | None = None
    participants: Participants | None = None
    timeline: Timeline | None = None
    delivery_format: DeliveryFormat | None = None
    state: StateCode | None = None
    availability: Availability | None = None
    message: Message
    source_path: PathValue = None
    landing_path: PathValue = None
    referrer_host: HostValue = None
    utm_source: UtmValue = None
    utm_medium: UtmValue = None
    utm_campaign: UtmValue = None
    utm_content: UtmValue = None
    utm_term: UtmValue = None
    website: Honeypot = None

    @model_validator(mode="before")
    @classmethod
    def _blank_means_missing(cls, data: Any) -> Any:
        if isinstance(data, dict):
            return {k: v for k, v in data.items() if not (k in BLANK_MEANS_MISSING and v == "")}
        return data


class OrganizationInquiryOut(StrictModel):
    reference: str
    message: str
