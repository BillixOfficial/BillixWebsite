from fastapi import APIRouter, BackgroundTasks, Depends, Request, status
from sqlalchemy.orm import Session

from app.core.config import Settings, get_settings
from app.core.db import get_db
from app.core.email import EmailSender, get_email_sender
from app.core.rate_limit import client_ip, write_rate_limit
from app.core.security import hash_ip, is_honeypot_tripped
from app.modules.organizations import service
from app.modules.organizations.schemas import OrganizationInquiryIn, OrganizationInquiryOut

router = APIRouter(prefix="/v1/organizations", tags=["organizations"])

THANKS = "Thank you. Your inquiry is with the Billix team. We reply within two business days."


@router.post(
    "/inquiries",
    status_code=status.HTTP_201_CREATED,
    response_model=OrganizationInquiryOut,
    dependencies=[Depends(write_rate_limit)],
)
def create_inquiry(
    body: OrganizationInquiryIn,
    request: Request,
    background: BackgroundTasks,
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
    sender: EmailSender = Depends(get_email_sender),
) -> OrganizationInquiryOut:
    if is_honeypot_tripped(body.website):
        return OrganizationInquiryOut(reference=service.new_reference(), message=THANKS)
    row, notify = service.create(
        db, settings, body, hash_ip(client_ip(request), settings.ip_hash_salt)
    )
    if notify is not None:
        background.add_task(sender.send, notify)
    return OrganizationInquiryOut(reference=row.reference, message=THANKS)
