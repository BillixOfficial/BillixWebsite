-- Institutional inquiries from /organizations/contact (business contact details only).
-- Mirrors apps/api Alembic migration 0003; keep them in sync.
-- Applied to the BillixOfficial project on 2026-11-30, with the founder's approval,
-- before the matching Edge Function route was deployed (see supabase/README.md).

CREATE TABLE organization_inquiries (
    reference VARCHAR(16) NOT NULL,
    full_name VARCHAR(120) NOT NULL,
    organization VARCHAR(160) NOT NULL,
    email VARCHAR(254) NOT NULL,
    job_title VARCHAR(120),
    phone VARCHAR(40),
    organization_type VARCHAR(32),
    service VARCHAR(32) NOT NULL,
    request_type VARCHAR(16) NOT NULL,
    participants VARCHAR(16),
    timeline VARCHAR(16),
    delivery_format VARCHAR(20),
    state VARCHAR(2),
    availability VARCHAR(300),
    message TEXT NOT NULL,
    source_path VARCHAR(200),
    landing_path VARCHAR(200),
    referrer_host VARCHAR(100),
    utm_source VARCHAR(100),
    utm_medium VARCHAR(100),
    utm_campaign VARCHAR(100),
    utm_content VARCHAR(100),
    utm_term VARCHAR(100),
    status VARCHAR(16) NOT NULL,
    ip_hash VARCHAR(64),
    id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL,
    CONSTRAINT pk_organization_inquiries PRIMARY KEY (id),
    CONSTRAINT uq_organization_inquiries_reference UNIQUE (reference),
    CONSTRAINT ck_organization_inquiries_service_valid CHECK (service IN ('workshops', 'financial-readiness-pilot', 'curriculum-licensing', 'sponsored-programs', 'utility-assistance', 'staff-training', 'partnership', 'other')),
    CONSTRAINT ck_organization_inquiries_request_type_valid CHECK (request_type IN ('information', 'consultation', 'proposal', 'demonstration', 'materials')),
    CONSTRAINT ck_organization_inquiries_organization_type_valid CHECK (organization_type IS NULL OR organization_type IN ('bank-credit-union', 'nonprofit', 'housing', 'workforce', 'government', 'utility', 'education', 'corporate-sponsor', 'other')),
    CONSTRAINT ck_organization_inquiries_participants_valid CHECK (participants IS NULL OR participants IN ('under-25', '25-100', '100-500', '500-plus', 'unsure')),
    CONSTRAINT ck_organization_inquiries_timeline_valid CHECK (timeline IS NULL OR timeline IN ('within-3-months', '3-6-months', '6-12-months', 'exploring')),
    CONSTRAINT ck_organization_inquiries_delivery_format_valid CHECK (delivery_format IS NULL OR delivery_format IN ('virtual', 'in-person', 'hybrid', 'organization-led', 'unsure')),
    CONSTRAINT ck_organization_inquiries_status_valid CHECK (status IN ('new', 'contacted', 'qualified', 'proposal', 'won', 'lost', 'closed'))
);

CREATE INDEX ix_organization_inquiries_email ON organization_inquiries (email);
CREATE INDEX ix_organization_inquiries_service ON organization_inquiries (service);
CREATE INDEX ix_organization_inquiries_status ON organization_inquiries (status);
CREATE INDEX ix_organization_inquiries_created_at ON organization_inquiries (created_at);

-- Only the Edge Function (service role) can read or write; the public Data API can't.
ALTER TABLE organization_inquiries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON organization_inquiries FROM anon, authenticated;
