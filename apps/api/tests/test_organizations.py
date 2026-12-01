import logging
from datetime import timedelta

import pytest
from sqlalchemy import func, select, update

from app.core.db import utcnow
from app.modules.organizations.models import OrganizationInquiry

URL = "/v1/organizations/inquiries"
THANKS = "Thank you. Your inquiry is with the Billix team. We reply within two business days."

INQUIRY = {
    "full_name": "  Jordan   Lee ",
    "organization": "Riverside\n Credit   Union",
    "email": "Jordan.Lee@Example.org",
    "service": "financial-readiness-pilot",
    "request_type": "proposal",
    "job_title": " Director of  Member Education ",
    "phone": " (555) 010-2030 x12 ",
    "organization_type": "bank-credit-union",
    "participants": "100-500",
    "timeline": "3-6-months",
    "delivery_format": "hybrid",
    "state": "nj",
    "availability": "Tuesdays after 2pm ET",
    "message": "  We'd like to bring utility bill workshops to our members this spring.  ",
    "source_path": "/organizations/contact",
    "landing_path": "/organizations",
    "referrer_host": "www.google.com",
    "utm_source": "linkedin",
    "utm_medium": "social",
    "utm_campaign": "cu-pilot-2027",
}

MINIMAL = {
    "full_name": "Sam Rivera",
    "organization": "Eastside Housing Partners",
    "email": "sam@example.org",
    "service": "workshops",
    "message": "Please send details about your community workshops.",
}


def count(db):
    return db.scalar(select(func.count()).select_from(OrganizationInquiry))


def only_row(db):
    return db.scalar(select(OrganizationInquiry))


def test_inquiry_happy_path_stores_and_notifies(client, db, sender):
    r = client.post(URL, json=INQUIRY)
    assert r.status_code == 201
    ref = r.json()["reference"]
    assert r.json() == {"reference": ref, "message": THANKS}
    assert ref.startswith("BLX-") and len(ref) == 12

    row = only_row(db)
    assert row.reference == ref
    assert row.full_name == "Jordan Lee"
    assert row.organization == "Riverside Credit Union"
    assert row.email == "jordan.lee@example.org"
    assert row.job_title == "Director of Member Education"
    assert row.phone == "(555) 010-2030 x12"
    assert row.service == "financial-readiness-pilot"
    assert row.request_type == "proposal"
    assert row.organization_type == "bank-credit-union"
    assert (row.participants, row.timeline, row.delivery_format) == (
        "100-500",
        "3-6-months",
        "hybrid",
    )
    assert row.state == "NJ"
    assert row.availability == "Tuesdays after 2pm ET"
    assert row.message == "We'd like to bring utility bill workshops to our members this spring."
    assert (row.source_path, row.landing_path) == ("/organizations/contact", "/organizations")
    assert row.referrer_host == "www.google.com"
    assert (row.utm_source, row.utm_medium, row.utm_campaign) == (
        "linkedin",
        "social",
        "cu-pilot-2027",
    )
    assert row.utm_content is None and row.utm_term is None
    assert row.status == "new"
    assert row.ip_hash and len(row.ip_hash) == 64

    assert len(sender.sent) == 1
    msg = sender.sent[0]
    assert msg.to == "inbox@billix.test"
    assert msg.reply_to == "jordan.lee@example.org"
    assert msg.subject == (
        f"[Billix organizations · Household Financial Readiness Pilot] {ref} · "
        "Riverside Credit Union"
    )
    assert msg.tags == {"kind": "organization_inquiry"}
    for line in (
        f"New organization inquiry {ref}\n",
        "Request: Written proposal\n",
        "Service: Household Financial Readiness Pilot\n",
        "Name: Jordan Lee\n",
        "Title: Director of Member Education\n",
        "Organization: Riverside Credit Union\n",
        "Organization type: bank-credit-union\n",
        "Email: jordan.lee@example.org\n",
        "Phone: (555) 010-2030 x12\n",
        "State: NJ\n",
        "Participants: 100-500\n",
        "Timeline: 3-6-months\n",
        "Delivery: hybrid\n",
        "Meeting availability: Tuesdays after 2pm ET\n",
        "\nMessage:\nWe'd like to bring utility bill workshops to our members this spring.\n\n",
        "Page: /organizations/contact\n",
        "Landing page: /organizations\n",
        "Referrer: www.google.com\n",
        "Campaign: utm_source=linkedin utm_medium=social utm_campaign=cu-pilot-2027\n",
        "Received: ",
    ):
        assert line in msg.text


def test_inquiry_defaults_and_minimal_notification(client, db, sender):
    long_org = "Northern " * 15  # 135 chars; subject keeps the first 80
    r = client.post(URL, json={**MINIMAL, "organization": long_org})
    assert r.status_code == 201
    row = only_row(db)
    assert row.request_type == "information"
    assert row.organization == long_org.strip()
    for field in (
        "job_title",
        "phone",
        "organization_type",
        "participants",
        "timeline",
        "delivery_format",
        "state",
        "availability",
        "source_path",
        "landing_path",
        "referrer_host",
        "utm_source",
        "utm_medium",
        "utm_campaign",
        "utm_content",
        "utm_term",
    ):
        assert getattr(row, field) is None, field

    msg = sender.sent[0]
    assert msg.subject.endswith(f"{row.reference} · {long_org.strip()[:80]}")
    assert msg.subject.startswith("[Billix organizations · Community workshops] ")
    assert "Request: Information\n" in msg.text
    for label in ("Title:", "Phone:", "State:", "Participants:", "Page:", "Campaign:"):
        assert label not in msg.text


@pytest.mark.parametrize(
    ("change", "fields"),
    [
        (
            {
                "full_name": None,
                "organization": None,
                "email": None,
                "service": None,
                "message": None,
            },
            {"full_name", "organization", "email", "service", "message"},
        ),
        (
            {
                "service": "consulting",
                "request_type": "call",
                "organization_type": "bank",
                "participants": "1000",
                "timeline": "soon",
                "delivery_format": "zoom",
            },
            {
                "service",
                "request_type",
                "organization_type",
                "participants",
                "timeline",
                "delivery_format",
            },
        ),
        ({"phone": "call me maybe"}, {"phone"}),
        ({"phone": "555-01"}, {"phone"}),
        ({"budget": "10k"}, {"budget"}),
        ({"message": "  too short "}, {"message"}),
        ({"message": "x" * 4001}, {"message"}),
        ({"full_name": "   ", "organization": "x" * 161}, {"full_name", "organization"}),
        ({"email": "not-an-email", "state": "ZZ"}, {"email", "state"}),
        ({"job_title": "x" * 121, "availability": "x" * 301}, {"job_title", "availability"}),
        ({"request_type": None}, {"request_type"}),
    ],
)
def test_inquiry_validation(client, db, sender, change, fields):
    body = {**INQUIRY, **change}
    body = {k: v for k, v in body.items() if not (v is None and k in MINIMAL)}
    r = client.post(URL, json=body)
    assert r.status_code == 422
    assert r.json()["error"]["code"] == "validation_error"
    assert set(r.json()["error"]["fields"]) == fields
    assert count(db) == 0
    assert sender.sent == []


def test_inquiry_empty_strings_mean_not_provided(client, db):
    blanks = {
        k: ""
        for k in (
            "organization_type",
            "participants",
            "timeline",
            "delivery_format",
            "request_type",
            "state",
            "phone",
            "job_title",
            "availability",
        )
    }
    r = client.post(URL, json={**MINIMAL, **blanks})
    assert r.status_code == 201
    row = only_row(db)
    assert row.request_type == "information"
    for k in blanks.keys() - {"request_type"}:
        assert getattr(row, k) is None, k

    r = client.post(URL, json={**MINIMAL, "service": "other", "availability": "   "})
    assert r.status_code == 201
    rows = db.scalars(select(OrganizationInquiry).where(OrganizationInquiry.service == "other"))
    assert [x.availability for x in rows] == [None]


def test_inquiry_attribution_is_sanitized_not_rejected(client, db, sender):
    bad = {
        "source_path": "organizations/contact",
        "landing_path": "/organizations?ref=abc",
        "referrer_host": "Google.com",
        "utm_source": "<script>",
        "utm_medium": "x" * 101,
        "utm_campaign": 42,
        "utm_content": "",
        "utm_term": None,
    }
    r = client.post(URL, json={**MINIMAL, **bad})
    assert r.status_code == 201
    row = only_row(db)
    for k in bad:
        assert getattr(row, k) is None, k
    assert "Campaign:" not in sender.sent[0].text

    good = {
        "source_path": " /organizations/contact ",
        "landing_path": "/organizations/workshops",
        "referrer_host": "news.example.com",
        "utm_source": "newsletter",
        "utm_medium": "email",
        "utm_campaign": "Fall 2026 + pilot",
        "utm_content": "cta_button-1",
        "utm_term": "utility bills",
    }
    r = client.post(URL, json={**MINIMAL, "service": "other", **good})
    assert r.status_code == 201
    row = db.scalar(select(OrganizationInquiry).where(OrganizationInquiry.service == "other"))
    assert row.source_path == "/organizations/contact"
    for k in good.keys() - {"source_path"}:
        assert getattr(row, k) == good[k], k
    assert (
        "Campaign: utm_source=newsletter utm_medium=email utm_campaign=Fall 2026 + pilot "
        "utm_content=cta_button-1 utm_term=utility bills\n"
    ) in sender.sent[1].text


def test_inquiry_honeypot_stores_nothing(client, db, sender):
    r = client.post(URL, json={**INQUIRY, "website": "https://spam.example"})
    assert r.status_code == 201
    assert r.json()["reference"].startswith("BLX-")
    assert r.json()["message"] == THANKS
    assert count(db) == 0
    assert sender.sent == []


def test_inquiry_duplicate_within_24h_returns_first_reference(client, db, sender):
    first = client.post(URL, json=INQUIRY).json()["reference"]
    again = client.post(URL, json={**INQUIRY, "email": "JORDAN.LEE@example.org"})
    assert again.status_code == 201
    assert again.json() == {"reference": first, "message": THANKS}
    assert count(db) == 1
    assert len(sender.sent) == 1

    # A different message or service is a new inquiry.
    other_msg = client.post(URL, json={**INQUIRY, "message": "A follow-up about staff training."})
    other_svc = client.post(URL, json={**INQUIRY, "service": "staff-training"})
    refs = {first, other_msg.json()["reference"], other_svc.json()["reference"]}
    assert len(refs) == 3
    assert count(db) == 3
    assert len(sender.sent) == 3

    # Outside the 24-hour window the same submission is stored again.
    db.execute(
        update(OrganizationInquiry)
        .where(OrganizationInquiry.reference == first)
        .values(created_at=utcnow() - timedelta(hours=25))
    )
    db.commit()
    late = client.post(URL, json=INQUIRY)
    assert late.status_code == 201
    assert late.json()["reference"] not in refs
    assert count(db) == 4
    assert len(sender.sent) == 4


def test_inquiry_rate_limited_with_shared_write_bucket(client, db):
    codes = [
        client.post(
            URL, json={**MINIMAL, "message": f"Inquiry number {i} about workshops."}
        ).status_code
        for i in range(5)
    ]
    assert codes == [201] * 5
    r = client.post(URL, json={**MINIMAL, "message": "One more inquiry about workshops."})
    assert r.status_code == 429
    assert r.json()["error"]["code"] == "rate_limited"
    assert r.headers["retry-after"] == "60"
    assert count(db) == 5
    # Same per-IP bucket as the other public forms.
    r = client.post(
        "/v1/contact",
        json={"name": "A", "email": "a@example.com", "topic": "general", "message": "hello there"},
    )
    assert r.status_code == 429


def test_inquiry_logs_exclude_personal_data(client, caplog):
    with caplog.at_level(logging.INFO):
        r = client.post(URL, json=INQUIRY)
    assert r.status_code == 201
    blob = "\n".join(f"{rec.getMessage()} {rec.__dict__}" for rec in caplog.records)
    assert r.json()["reference"] in blob
    for secret in ("jordan.lee", "Jordan Lee", "010-2030", "utility bill workshops", "Riverside"):
        assert secret not in blob
