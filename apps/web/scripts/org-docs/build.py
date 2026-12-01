#!/usr/bin/env python3
"""Build the Billix organization documents (US Letter PDFs) for /organizations/resources.

    cd apps/web/scripts/org-docs && python3 build.py            # build all six
    python3 build.py capability lesson                          # build only some (slug prefixes)

For each document this script:
  1. writes build/<name>.html (one fixed-size .sheet per page; styles in org-docs.css),
  2. loads it in headless Chrome and checks that every page's content fits (no overflow),
  3. prints it to PDF with Chrome (tagged, with a document outline from the headings),
  4. sets PDF metadata with pypdf and writes public/downloads/organizations/<name>.pdf,
  5. re-reads the PDF and checks page count, extractable text, footers and content rules.

Every number on the sample bill and in the illustrative calculations is computed here and asserted.
The repository is public: nothing in these documents may be confidential (see README.md).
"""
import re
import subprocess
import sys
import tempfile
from dataclasses import dataclass
from datetime import date
from decimal import ROUND_HALF_UP, Decimal
from pathlib import Path

from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, TextStringObject

HERE = Path(__file__).resolve().parent
WEB = HERE.parent.parent                                  # apps/web
OUT = WEB / "public" / "downloads" / "organizations"
BUILD = HERE / "build"
LOGO_SRC = WEB / "public" / "brand" / "billix-logo-transparent.png"
CHROME = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"

EDITION = "November 2026"
SITE = "billixapp.com"
EMAIL = "info@billixapp.com"
CONTACT_PAGE = "billixapp.com/organizations/contact"
# The founders prefer not to be named in public materials: contact goes to the team.
POC_NAME = "The Billix team"
SAMPLE_LABEL = "Illustrative Sample — Not Actual Client Results"


# =============================================================== shared wording
POSITIONING = ("Billix helps individuals, families and organizations better understand, manage and afford "
               "the essential costs of everyday living through practical financial education and technology.")
INSTITUTIONAL = ("Billix helps organizations deliver practical household financial education, improve access to "
                 "affordability resources and support stronger household financial outcomes.")
COMPANY = "Billix LLC is a privately owned, founder-led company based in Michigan, established in July 2024."
COMPLEMENT = ("Billix programs complement existing financial education rather than replace it. They focus on bills "
              "and recurring household costs rather than credit, investing or other topics.")
SPANISH = "Materials are in English. Spanish-language versions are available on request."
PRICING = "Pricing is available on request through a written proposal."
CRA_NOTE = ("Organizations considering a sponsored program should independently evaluate whether the sponsorship "
            "may qualify for Community Reinvestment Act consideration or other regulatory or funding treatment. "
            "Billix does not guarantee any such treatment.")
EDUCATIONAL = ("Billix programs are educational. They do not provide individual financial, legal or tax advice, "
               "and they do not guarantee savings or other financial results.")

WORKSHOP_TOPICS = [
    "Understanding Your Electric Bill", "Household Bills 101", "The Real Cost of Renting Your First Apartment",
    "Household Expenses Beyond the Rent", "Understanding Water and Sewer Charges", "Internet and Phone Costs",
    "Preparing for Winter Utility Expenses", "Understanding Utility Assistance", "Managing the Costs of Independent Living",
]
SESSION_ONE = ("Understanding Household Bills", [
    "Common types of household bills", "Reading utility statements", "Billing periods", "Usage-based charges",
    "Fixed charges", "Taxes and fees", "Estimated readings", "Common reasons bills increase",
    "Recognizing potential billing errors",
])
SESSION_TWO = ("Managing Household Expenses and Accessing Assistance", [
    "Planning monthly household expenses", "Comparing household service options", "Understanding payment arrangements",
    "Avoiding unnecessary fees", "Identifying relevant assistance resources", "Preparing to communicate with service providers",
    "Creating a household expense action plan",
])
PILOT_OBJECTIVES = [
    "Identify common household expenses", "Recognize key sections of a utility bill",
    "Understand common billing terminology", "Develop a basic household expense plan",
    "Identify appropriate assistance resources", "Practice communicating with utility providers",
]
PILOT_RECEIVES = [
    ("Program delivery", "Both sessions, delivered as agreed in writing."),
    ("Educational materials", "Participant handbook, expense planning worksheet and a localized resource guide."),
    ("Participant assessments", "Short knowledge checks before and after the program."),
    ("Aggregate feedback", "Participant feedback, summarized without names."),
    ("Summary reporting", "Participation, assessment results and what participants asked about."),
    ("Recommendations", "Suggestions for follow-up education based on what the group needed most."),
]
CUSTOMIZE = [
    ("Geography", "Local utilities, state assistance programs and consumer protections."),
    ("Participant demographics", "Examples and exercises that match participants’ stage of life."),
    ("Existing initiatives", "Fits alongside financial coaching, housing counseling or job training."),
    ("Duration", "Session length adjusted to the organization’s schedule."),
    ("Delivery format", "Live virtual, in person subject to location and scheduling, or a mix."),
    ("Objectives", "Emphasis on the topics participants need most."),
]
PARTICIPANTS = [
    "First-time renters and homebuyers", "Young adults", "Workforce program participants", "College students",
    "Families navigating financial transitions", "Community members",
]
CURRICULUM = [
    ("Digital curriculum", "Lesson plans organized into modules on household bills, recurring expenses and assistance."),
    ("Facilitator guides", "Talking points, timing, discussion questions and answer keys."),
    ("Participant workbooks", "Worksheets and reference pages participants keep."),
    ("Sample household bills", "Fictional, annotated bills for practice."),
    ("Educational videos", "Short Billix explainer videos for use in sessions."),
    ("Presentation slides", "Slides that follow each lesson plan."),
    ("Practical activities", "Bill-reading, planning and role-play exercises."),
    ("Pre/post assessments", "Knowledge checks with an answer guide."),
    ("Localized resources", "Supplements for a state’s utilities, assistance programs and protections."),
    ("Facilitator orientation", "A live session to prepare staff to teach the material."),
    ("Content updates", "Revisions when rates, programs or rules change during the license term."),
]
DELIVERY_MODELS = [
    ("Organization-led", "The organization’s staff teach the licensed material in its own programs."),
    ("Billix-led", "Billix delivers the sessions, live online or in person, subject to location and scheduling."),
    ("Hybrid", "Billix delivers some sessions and the organization’s staff deliver others."),
    ("Train-the-facilitator", "Billix prepares the organization’s facilitators, then supports them as they teach."),
]
SPONSOR_FLOW = [
    ("Sponsor", "A financial institution, utility, foundation or corporate sponsor funds the initiative."),
    ("Community organization", "A nonprofit, school, housing provider or workforce program connects participants."),
    ("Billix", "Develops and delivers the agreed education and materials."),
    ("Participants", "Learn practical skills for managing household bills."),
    ("Reporting", "The sponsor receives the agreed program reporting."),
]
SPONSOR_DELIVERABLES = [
    "Customized programs", "Workshops", "Digital materials", "Assessments", "Aggregate reporting",
    "Sponsor acknowledgment, subject to agreement",
]
ORG_TYPES = [
    "Banks and credit unions", "Nonprofits", "Housing counseling agencies and housing authorities",
    "Workforce development organizations", "Colleges, school districts and adult education",
    "Municipal and government agencies", "Utility providers", "Corporate sponsors",
]
TECH = [  # capability, status, scope
    ("Household assistance navigation", "Available",
     "Public state utility-bill guides that point to assistance programs."),
    ("Application intake", "In development",
     "Mobile screening that guides households to programs; not used with real applicants."),
    ("Document organization", "Proposed capability",
     "Would check documents and assemble a review-ready file."),
    ("Workflow management and staff review assistance", "Proposed capability",
     "Would show staff what is complete, missing or needs attention."),
    ("Pledge and hold tracking", "Proposed capability",
     "Would follow approved pledges to a confirmed account hold."),
    ("Program reporting", "Proposed capability",
     "Would report aggregate activity for managers and funders."),
    ("AI-supported administrative tasks", "Proposed capability",
     "Would draft routine letters and notes for staff to review."),
]
TECH_PRINCIPLES = [
    ("Billix does not hold or move funds.", "Billix is never in the money path."),
    ("Billix is not the system of record.", "Organizations keep their own records."),
    ("Billix does not decide eligibility.", "A caseworker makes every determination."),
]
ENGAGEMENT = [
    ("Discuss organizational needs", "Participants, goals and timing."),
    ("Select a program or solution", "The service that fits best."),
    ("Customize the engagement", "Local content, format and length."),
    ("Deliver the agreed services", "As set out in a written agreement."),
    ("Assess and report outcomes", "Where included in the agreement."),
]
METHOD = [
    ("Understand participant needs", "Who participants are and which bills they face."),
    ("Introduce practical concepts", "One household cost at a time."),
    ("Explain billing terminology", "The words that appear on real bill layouts."),
    ("Demonstrate realistic examples", "Fictional but realistic bills and budgets."),
    ("Apply knowledge through exercises", "Reading sample bills and planning expenses."),
    ("Assess understanding", "Short knowledge checks before and after."),
    ("Provide practical action steps", "A plan and resources to act on."),
]
SITUATIONS = [
    "Receiving a first utility bill", "Understanding charges", "Managing recurring expenses",
    "Recognizing billing errors", "Preparing for independent living", "Identifying assistance",
    "Communicating with providers",
]
RESOURCES = [  # verified, live on billixapp.com
    "Plain-English guides to 12 household bill categories",
    "Utility-bill guides for all 50 states and D.C.",
    "A 58-term billing glossary",
    "Seven explainer videos on YouTube, narrated by the illustrated character Alice (AI voice, disclosed)",
    "Articles and dated bill updates with cited primary sources",
    "Published editorial standards",
    "An electricity cost calculator and a two-plan electricity comparison",
    "An interactive bill decoder and a supply-or-delivery quiz",
    "Three printable worksheets: bill tracker, bill audit and moving checklist",
]

assert [t[1] for t in TECH] == ["Available", "In development"] + ["Proposed capability"] * 5
assert len(WORKSHOP_TOPICS) == 9 and len(SESSION_ONE[1]) == 9 and len(SESSION_TWO[1]) == 7
assert len(CURRICULUM) == 11 and len(ORG_TYPES) == 8 and len(ENGAGEMENT) == 5 and len(METHOD) == 7


# =============================================================== html helpers
def ul(items, cls=""):
    c = f' class="{cls}"' if cls else ""
    return f"<ul{c}>" + "".join(f"<li>{i}</li>" for i in items) + "</ul>"


def ol(items, cls=""):
    c = f' class="{cls}"' if cls else ""
    return f"<ol{c}>" + "".join(f"<li>{i}</li>" for i in items) + "</ol>"


def table(headers, rows, cls="", caption="", row_head=False, num=(), extra_row=""):
    """A real data table: column headers in <thead>, optional row headers (first cell)."""
    def cell(j, v, tag="td"):
        k = ' class="num"' if j in num else ""
        return f"<{tag}{k}>{v}</{tag}>"
    numcls = ' class="num"'
    th = "".join(f'<th scope="col"{numcls if j in num else ""}>{h}</th>' for j, h in enumerate(headers))
    body = ""
    for r in rows:
        cells = ""
        for j, v in enumerate(r):
            if j == 0 and row_head:
                cells += f'<th scope="row">{v}</th>'
            else:
                cells += cell(j, v)
        body += f"<tr>{cells}</tr>"
    cap = f"<caption>{caption}</caption>" if caption else ""
    c = f' class="{cls}"' if cls else ""
    return f"<table{c}>{cap}<thead><tr>{th}</tr></thead><tbody>{body}{extra_row}</tbody></table>"


def field(k, v=""):
    return f'<div class="field"><span class="k">{k}</span><span class="v">{v}</span></div>'


def lines(n):
    return '<div class="lines" aria-hidden="true">' + "<div></div>" * n + "</div>"


def steps(items, cls):
    return f'<ol class="steps {cls}">' + "".join(
        f'<li><span class="n">{i}</span><b>{t}</b>{d}</li>' for i, (t, d) in enumerate(items, 1)) + "</ol>"


def contact_strip(lead="To discuss a program or request a written proposal", sub=None):
    sub = sub or f"{PRICING} {SPANISH}"
    return (f'<div class="contact"><div><div class="big">{lead}</div>'
            f'<div class="small">{sub}</div></div>'
            f'<div><b>{POC_NAME}</b><br>'
            f'<a class="gold" href="mailto:{EMAIL}">{EMAIL}</a> &middot; <a href="https://{CONTACT_PAGE}">{CONTACT_PAGE}</a></div></div>')


# =============================================================== page frame
@dataclass
class Doc:
    slug: str            # output file name, without .pdf
    title: str           # <title> and PDF title
    short: str           # name used in the footer
    kind: str            # small label in the masthead
    subject: str         # PDF subject
    pages: list          # HTML for each page's content area
    page_range: tuple    # allowed (min, max) page count
    label: str = ""      # optional label repeated on every page
    dollars_ok: bool = False   # only the lesson's fictional bill may show dollar amounts


def brand(small=False):
    tag = "" if small else f'<div class="tag">Billix LLC &middot; {SITE}</div>'
    return (f'<div class="brand"><img src="billix-logo.png" alt="Billix logo">'
            f'<div><div class="name">Billix</div>{tag}</div></div>')


def frame(doc, i, n, body):
    if i == 1:
        head = f'<header class="mast">{brand()}<div class="meta"><b>{doc.kind}</b>{EDITION}</div></header>'
    else:
        head = f'<div class="runhead">{brand(True)}<div class="doc">{doc.short} &middot; {EDITION}</div></div>'
    label = f'<div class="sample-label{" slim" if i > 1 else ""}">{doc.label}</div>' if doc.label else ""
    foot = (f'<footer class="foot"><span>Billix LLC &middot; {SITE} &middot; {EMAIL}</span>'
            f'<span>{doc.short} &middot; {EDITION} &middot; Page {i} of {n}</span></footer>')
    return f'<section class="sheet">{head}{label}<div class="content">{body}</div>{foot}</section>'


FIT_JS = """
document.fonts.ready.then(() => {
  const out = [];
  document.querySelectorAll('.sheet').forEach((s, i) => {
    const c = s.querySelector('.content');
    const cr = c.getBoundingClientRect();
    let bottom = cr.top;
    for (const el of c.children) { const r = el.getBoundingClientRect(); if (r.height) bottom = Math.max(bottom, r.bottom); }
    let wide = 0;
    c.querySelectorAll('table, .bill, .steps, .flow, .fields').forEach(el => { if (el.scrollWidth > el.clientWidth + 1) wide++; });
    out.push([i + 1, Math.round(c.scrollHeight - c.clientHeight), Math.round(100 * (bottom - cr.top) / cr.height), wide].join(':'));
  });
  document.body.setAttribute('data-fit', out.join(' '));
});
"""


def html(doc):
    n = len(doc.pages)
    sheets = "".join(frame(doc, i, n, body) for i, body in enumerate(doc.pages, 1))
    return (f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>{doc.title}</title>'
            f'<meta name="author" content="Billix LLC"><meta name="description" content="{doc.subject}">'
            f'<link rel="stylesheet" href="../org-docs.css"></head><body>{sheets}'
            f'<script>{FIT_JS}</script></body></html>')


# =============================================================== 1. capability statement
def capability():
    facts = [("Company", "Billix LLC"), ("Ownership", "Privately owned, founder-led"), ("Based in", "Michigan"),
             ("Established", "July 2024"), ("Website", f'<a href="https://{SITE}">{SITE}</a>'),
             ("Email", f'<a href="mailto:{EMAIL}">{EMAIL}</a>'), ("Point of contact", f'{POC_NAME}, <a href="https://{CONTACT_PAGE}">{CONTACT_PAGE}</a>')]
    strip = '<dl class="strip">' + "".join(
        f'<div{" class=wide" if k == "Point of contact" else ""}><dt>{k}</dt><dd>{v}</dd></div>' for k, v in facts) + "</dl>"
    competencies = [
        "<b>Household bill education.</b> Plain-language instruction on utility statements and other recurring bills.",
        "<b>Household expense planning.</b> Exercises for planning monthly expenses, comparing service options and "
        "avoiding unnecessary fees.",
        "<b>Assistance resource navigation.</b> Localized guides to relevant utility assistance programs.",
        "<b>Curriculum and materials development.</b> Facilitator guides, handbooks, fictional sample bills, "
        "worksheets, slides, videos and assessments.",
        "<b>Program delivery.</b> Live virtual, or in person subject to location and scheduling; Billix-led, "
        "organization-led or hybrid.",
        "<b>Assessment and reporting.</b> Pre/post assessments, feedback surveys and aggregate summary reports.",
    ]
    services = table(
        ["Service", "What it is"],
        [["Community Workshops", "60–90 minute sessions, usually on one cost topic, with fictional sample bills."],
         ["Household Financial Readiness Pilot", "Flagship program: two sessions for up to 25 participants, with a summary report."],
         ["Curriculum Licensing", "Ready-to-teach materials for organization-led, Billix-led or hybrid delivery."],
         ["Sponsored Community Programs", "Sponsor-funded programs delivered with a community organization."],
         ["Staff Training", "Orientation for counselors, case managers and frontline staff."]],
        cls="services", row_head=True)
    p1 = f"""
<h1>Capability Statement</h1>
<p class="lede">{INSTITUTIONAL}</p>
{strip}
<div class="two">
 <div>
  <h2>Company overview</h2>
  <p class="serif">{COMPANY} Billix publishes plain-language guides to household bills at {SITE} and works with
  organizations to teach the costs households manage every month. {COMPLEMENT}</p>
  <h2>Mission</h2>
  <p class="mission">{POSITIONING}</p>
 </div>
 <div>
  <h2>Core competencies</h2>
  {ul(competencies, "small")}
 </div>
</div>
<h2>Educational services</h2>
{services}
<h2>Published resources</h2>
<p class="small" style="margin-bottom:0">Free and public at {SITE}: plain-language guides to 12 household bill categories;
utility-bill guides for all 50 states and D.C.; a 58-term billing glossary; explainer videos and Shorts; sourced articles and dated
bill updates; an electricity cost calculator and plan comparison; and printable worksheets. {SPANISH}</p>"""

    tech = table(["Capability", "Status", "Scope"],
                 [[n, f'<span class="status{" on" if s == "Available" else ""}">{s}</span>', d] for n, s, d in TECH],
                 cls="tech", row_head=True)
    differentiators = [
        "<b>Focus on everyday household expenses.</b> Utility bills and the recurring costs households handle every month.",
        "<b>Practical exercises.</b> Fictional sample bills, worksheets and realistic scenarios.",
        "<b>Plain-language, sourced explanations.</b> Published editorial standards and cited primary sources.",
        "<b>Adaptable materials.</b> Taught by Billix or by an organization’s own staff.",
        "<b>Technology-supported learning.</b> Free calculators, an interactive bill decoder, a quiz and videos.",
        "<b>Customization.</b> Geography, participant demographics, existing initiatives, duration, delivery format "
        "and objectives.",
    ]
    principles = "".join(f"<div><b>{a}</b> {b}</div>" for a, b in TECH_PRINCIPLES)
    p2 = f"""
<h2>Technology capabilities</h2>
<p class="small" style="margin-bottom:0.03in">Statuses as of {EDITION}. In development and proposed capabilities are not available today.</p>
{tech}
<div class="principles">{principles}</div>
<div class="two">
 <div>
  <h2>Differentiators</h2>
  {ul(differentiators, "small")}
 </div>
 <div>
  <h2>Organizations served</h2>
  <p class="small" style="margin-bottom:0.04in">Programs and materials are designed for:</p>
  {ul(ORG_TYPES, "small")}
 </div>
</div>
<h2>Engagement process</h2>
{steps(ENGAGEMENT, "five")}
<div class="grow"></div>
<p class="note">Billix programs are educational. They do not provide individual financial, legal or tax advice and do not promise savings. Sponsors should evaluate any regulatory treatment, such as CRA consideration, independently.</p>
{contact_strip()}"""
    return Doc("billix-capability-statement", "Billix Capability Statement", "Capability Statement", "For organizations",
               "Company overview, core competencies, educational services, technology capabilities and how to work with Billix.",
               [p1, p2], (2, 2))


# =============================================================== 2. pilot one-pager
def pilot():
    glance = (
        '<dl class="facts">'
        "<dt>Sessions</dt><dd>Two instructor-led sessions, 60–90 minutes each</dd>"
        "<dt>Group size</dt><dd>Up to 25 participants</dd>"
        "<dt>Delivery</dt><dd>Live virtual, or in person subject to location and scheduling</dd>"
        "<dt>Participant materials</dt><dd>Digital participant handbook, household expense planning worksheet and a "
        "localized utility assistance resource guide</dd>"
        "<dt>Assessment</dt><dd>Pre-program and post-program assessment; participant feedback survey</dd>"
        "<dt>Reporting</dt><dd>Summary report for your organization (and sponsor, if any)</dd>"
        "<dt>Language</dt><dd>English; Spanish-language versions on request</dd>"
        "</dl>")
    p1 = f"""
<h1>Household Financial Readiness Pilot<span class="sub">A two-session program on household bills, expenses and assistance</span></h1>
<div class="split wide-side">
 <div>
  <h2>Overview</h2>
  <p class="serif">The Household Financial Readiness Pilot is Billix’s flagship program for organizations. In two
  instructor-led sessions, participants learn to read the bills that arrive every month, plan their household
  expenses and find assistance resources that fit their situation. Exercises use fictional sample bills, so no one
  is asked to share their own account details.</p>
  <p class="serif">The pilot complements an organization’s existing financial education. It focuses on utility bills
  and recurring household costs rather than credit, investing or other topics.</p>
  <h2>Intended participants</h2>
  {ul(PARTICIPANTS, "cols2")}
  <h2>Learning objectives</h2>
  <p class="small" style="margin-bottom:0.03in">The program is designed to give participants opportunities to:</p>
  {ul([o[0].lower() + o[1:] for o in PILOT_OBJECTIVES])}
 </div>
 <aside class="side">
  <h2>At a glance</h2>
  {glance}
 </aside>
</div>
<h2>Program structure</h2>
<div class="two">
 <div class="session"><div class="when">Session One &middot; 60–90 minutes</div><h3>{SESSION_ONE[0]}</h3>{ul(SESSION_ONE[1], "cols2 small")}</div>
 <div class="session"><div class="when">Session Two &middot; 60–90 minutes</div><h3>{SESSION_TWO[0]}</h3>{ul(SESSION_TWO[1], "small")}</div>
</div>"""

    receives = "".join(f"<li><b>{a}.</b> {b}</li>" for a, b in PILOT_RECEIVES)
    custom = "".join(f"<li><b>{a}.</b> {b}</li>" for a, b in CUSTOMIZE)
    p2 = f"""
<div class="two">
 <div>
  <h2>What the organization receives</h2>
  <ul>{receives}</ul>
 </div>
 <div>
  <h2>Customization</h2>
  <p class="small" style="margin-bottom:0.03in">Each pilot is adapted to the organization and its participants:</p>
  <ul>{custom}</ul>
 </div>
</div>
<h2>How the pilot runs</h2>
{steps([("Plan", "Agree on participants, dates, format and objectives."),
        ("Localize", "Billix prepares the resource guide for local utilities and state programs."),
        ("Assess", "Participants complete a short pre-program assessment."),
        ("Teach", "Two instructor-led sessions with practical exercises."),
        ("Report", "Post-program assessment, feedback survey and summary report.")], "five")}
<h2>Sample materials</h2>
<p class="serif">Organizations can review a sample lesson (Understanding Your Electric Bill), the household expense
planning worksheet and an illustrative outcomes report format at {SITE}/organizations/resources.</p>
<h2>Good to know</h2>
<ul class="small">
 <li>Learning objectives describe what the program is designed to address; they are not promised results.</li>
 <li>{EDUCATIONAL}</li>
 <li>Reports to the organization use aggregate results and feedback without participant names.</li>
 <li>{CRA_NOTE}</li>
</ul>
<div class="grow"></div>
<h2>How to inquire</h2>
{contact_strip("Request a written proposal",
               f'Use the inquiry form at <a href="https://{CONTACT_PAGE}"><b>{CONTACT_PAGE}</b></a> or email '
               f'<a href="mailto:{EMAIL}"><b>{EMAIL}</b></a>. {PRICING}')}"""
    return Doc("billix-financial-readiness-pilot", "Household Financial Readiness Pilot: Program Overview",
               "Household Financial Readiness Pilot", "Program overview",
               "Structure, sessions, learning objectives, deliverables and customization for the Billix Household Financial Readiness Pilot.",
               [p1, p2], (1, 2))


# =============================================================== 3. educational services overview
def services():
    models = table(["Delivery model", "How it works"], [[a, b] for a, b in DELIVERY_MODELS], cls="models", row_head=True)
    p1 = f"""
<h1>Educational Services Overview</h1>
<p class="lede">{INSTITUTIONAL}</p>
<p class="serif">{COMPLEMENT} Every program uses fictional sample bills and practical exercises, so participants never
need to share their own account details.</p>
<h2>Community Workshops</h2>
<p class="serif">Single sessions of 60–90 minutes, usually on one household cost topic (topics can be combined), delivered
live online or in person, subject to location and scheduling. Each workshop includes practical exercises with fictional sample bills, digital
participant materials and a participant feedback form.</p>
{ul(WORKSHOP_TOPICS, "cols3 small topics")}
<h2>Household Financial Readiness Pilot</h2>
<p class="serif">The flagship program: two instructor-led sessions of 60–90 minutes each for up to 25 participants,
with a digital participant handbook, a household expense planning worksheet, a localized utility assistance resource
guide, pre-program and post-program assessments, a participant feedback survey and a summary report for the
organization (and sponsor, if any).</p>
<div class="two">
 <div class="session"><div class="when">Session One</div><h3>{SESSION_ONE[0]}</h3>
  <p class="small">Common household bills, reading utility statements, billing periods, usage-based and fixed charges,
  taxes and fees, estimated readings, why bills increase and recognizing potential billing errors.</p></div>
 <div class="session"><div class="when">Session Two</div><h3>{SESSION_TWO[0]}</h3>
  <p class="small">Planning monthly expenses, comparing service options, payment arrangements, avoiding unnecessary fees,
  finding assistance resources, preparing to talk with providers and a household expense action plan.</p></div>
</div>
<h2>Curriculum Licensing</h2>
<p class="serif" style="margin-bottom:0.03in">For organizations that want their own staff or volunteers to teach household
bill education. A license can include the following, each prepared for the licensee:</p>
{ul([a for a, _ in CURRICULUM], "cols3 small")}
{models}
<p class="note" style="margin-top:0.05in">License scope, customization and support are set out in each written agreement.
Redistribution is limited to what the written agreement allows.</p>"""

    flow = '<ol class="flow">' + "".join(f"<li><b>{a}</b>{b}</li>" for a, b in SPONSOR_FLOW) + "</ol>"
    materials = table(["Material", "Purpose"], [
        ["Participant handbook", "Key terms, examples and reference pages participants keep."],
        ["Expense planning worksheet", "A print-friendly plan for rent, utilities, internet, phone and other recurring costs."],
        ["Assistance resource guide", "Assistance programs and consumer protections for the participants’ state and utilities."],
        ["Fictional sample bills", "Realistic bills for practice, clearly marked as fictional."],
        ["Facilitator guides and slides", "Timing, talking points, discussion questions and answer keys."],
        ["Assessments and feedback forms", "Short pre/post knowledge checks and a participant feedback survey."],
    ], cls="materials", row_head=True)
    p2 = f"""
<h2>Sponsored Community Programs</h2>
<p class="serif">A sponsor funds a household financial education initiative, a community organization connects
participants, and Billix develops and delivers the program. Deliverables can include customized programs, workshops,
digital materials, assessments, aggregate reporting and sponsor acknowledgment, subject to agreement.</p>
{flow}
<p class="note">Sponsors should evaluate any regulatory or funding treatment, such as Community Reinvestment Act consideration, independently. Billix does not guarantee it.</p>
<h2>Staff Training</h2>
<p class="serif">Orientation for counselors, case managers and frontline staff on reading household bills and navigating
assistance resources. Facilitator orientation can be included with a curriculum license.</p>
<h2>Educational materials</h2>
{materials}
<p class="note" style="margin-top:0.05in">Lessons can also draw on Billix’s free public resources at {SITE}: guides to
12 household bill categories, utility-bill guides for all 50 states and D.C., a 58-term glossary, explainer videos,
an electricity cost calculator and printable worksheets.</p>
<h2>Methodology</h2>
<p class="small" style="margin-bottom:0.03in">Billix programs follow the same practical sequence, built around real-life
situations such as {", ".join(s.lower() for s in SITUATIONS[:-1])} and {SITUATIONS[-1].lower()}.</p>
{steps([(t, "") for t, _ in METHOD], "seven")}
<div class="grow"></div>
{contact_strip()}"""
    return Doc("billix-educational-services-overview", "Billix Educational Services Overview", "Educational Services Overview",
               "For organizations",
               "Community workshops, the Household Financial Readiness Pilot, curriculum licensing, sponsored programs, staff training and methodology.",
               [p1, p2], (2, 2))


# =============================================================== 4. sample outcomes report
# One illustrative calculation, clearly labelled, to show how knowledge change is computed.
ILL_MATCHED, ILL_BEFORE, ILL_AFTER = 20, 8, 15


def outcomes():
    pct_before = Decimal(100 * ILL_BEFORE) / ILL_MATCHED
    pct_after = Decimal(100 * ILL_AFTER) / ILL_MATCHED
    change = pct_after - pct_before
    assert ILL_BEFORE <= ILL_MATCHED and ILL_AFTER <= ILL_MATCHED
    assert (pct_before, pct_after, change) == (Decimal(40), Decimal(75), Decimal(35))

    overview = '<div class="fields">' + "".join([
        field("Sponsoring organization"), field("Community partner(s)"),
        field("Program", "Household Financial Readiness Pilot"), field("Delivery format"),
        field("Program dates"), field("Location or platform"),
        field("Facilitator(s)"), field("Report date"),
    ]) + "</div>"
    blank = '<span class="blankcell"></span>'
    participation = table(
        ["Session", "Date", "Format", "Registered", "Attended", "Pre-assessment completed", "Post-assessment completed"],
        [["Session One", "", "", "", "", "", "—"], ["Session Two", "", "", "", "", "—", ""]],
        cls="blank", row_head=True,
        extra_row='<tr class="total"><th scope="row">Attended both sessions</th><td></td><td></td><td></td><td></td>'
                  '<td colspan="2">Matched pre/post assessments: ' + blank + '</td></tr>')
    objectives = table(
        ["Learning objective", "Assessment items", "Addressed in"],
        [[o, f"Items {2 * i + 1}–{2 * i + 2}", s] for i, (o, s) in enumerate(zip(PILOT_OBJECTIVES, [
            "Sessions One and Two", "Session One", "Session One", "Session Two", "Session Two", "Session Two"]))],
        row_head=True)
    p1 = f"""
<h1>Program Outcomes Report<span class="sub">Household Financial Readiness Pilot &middot; sample report format</span></h1>
<p class="lede">The format of the summary report Billix prepares for the organization (and any sponsor) at the end of a program.
Fields are left blank here; in an actual report they are completed from attendance records, assessments and feedback surveys.</p>
<h2><span class="num">1</span>Program overview</h2>
{overview}
<p class="small" style="margin:0.1in 0 0">Program summary (what was delivered, to whom and any changes from the plan):</p>
{lines(2)}
<h2><span class="num">2</span>Participation</h2>
{participation}
<p class="note" style="margin-top:0.04in">Counts only. The report does not include participant names or other personal information.</p>
<h2><span class="num">3</span>Learning objectives</h2>
<p class="small">The program is built around six learning objectives. Each objective is measured by two items on the pre-program and post-program assessment.</p>
{objectives}"""

    knowledge = table(
        ["Learning objective", "Before (% correct)", "After (% correct)", "Change (points)"],
        [[o, "", "", ""] for o in PILOT_OBJECTIVES], cls="blank", row_head=True, num=(1, 2, 3),
        extra_row='<tr class="total"><th scope="row">Average across all items</th><td></td><td></td><td></td></tr>')
    feedback_items = [
        "The session was easy to understand.", "The examples were relevant to my household.",
        "I feel more confident reading a utility bill.", "I know where to look for assistance resources.",
        "I plan to use the expense planning worksheet.", "I would recommend this program to others.",
    ]
    feedback = table(["Statement", "Strongly agree", "Agree", "Neutral", "Disagree", "Strongly disagree", "Responses"],
                     [[s, "", "", "", "", "", ""] for s in feedback_items], cls="blank feedback", row_head=True)
    p2 = f"""
<h2><span class="num">4</span>Assessment methodology</h2>
<ul class="serif sm">
 <li>Participants complete the same 12-item assessment before Session One and after Session Two. Two items address
 each learning objective.</li>
 <li>Each item is scored correct or incorrect. Pre-program and post-program assessments are matched with an anonymous
 code, and only matched pairs are included in the knowledge change results.</li>
 <li>Results are reported as the percentage of matched participants answering each item correctly, before and after,
 and the change in percentage points.</li>
 <li>The feedback survey uses a five-point agreement scale and optional written comments.</li>
</ul>
<div class="callout"><b style="font-family:var(--sans)">Illustrative calculation, not actual results.</b> If
{ILL_MATCHED} participants complete both assessments, and {ILL_BEFORE} answer an item correctly before the program and
{ILL_AFTER} after, the item shows {pct_before:.0f}% before and {pct_after:.0f}% after: a change of
{change:+.0f} percentage points.</div>
<h2><span class="num">5</span>Knowledge change</h2>
<p class="small">Matched pre/post assessments: n = {blank}. Percentages are averaged across the two items for each objective.</p>
{knowledge}
<h2><span class="num">6</span>Participant feedback</h2>
<p class="small">Number of participants selecting each response. Feedback survey responses: n = {blank}.</p>
{feedback}"""

    recs = "".join(f'<p class="small" style="margin:0.08in 0 0"><b>{k}</b></p>{lines(2)}' for k in [
        "Topics participants asked to learn more about",
        "Suggested follow-up education (sessions, materials or resources)",
        "Changes recommended for the next program",
    ])
    limitations = [
        "<b>Self-reported feedback.</b> Survey responses reflect participants’ own views and may be influenced by how "
        "they felt on the day.",
        "<b>Small samples.</b> A single program has a small number of participants, so percentages can change a lot "
        "with a few answers.",
        "<b>No comparison group.</b> The pre/post design has no control group, so changes cannot be attributed to the "
        "program alone.",
        "<b>Incomplete matching.</b> Participants who complete both assessments may differ from those who do not.",
        "<b>Short-term knowledge only.</b> Assessments measure knowledge at the end of the program, not later behavior "
        "or household financial outcomes.",
        "<b>Not a standardized instrument.</b> The assessment is a program knowledge check; it has not been validated "
        "as a research instrument, and results should not be generalized beyond the group.",
    ]
    p3 = f"""
<p class="small" style="margin-top:0.06in"><b>Selected participant comments</b> (shared without names):</p>
{lines(3)}
<h2><span class="num">7</span>Recommendations</h2>
{recs}
<h2><span class="num">8</span>Limitations</h2>
<p class="small">Results in this report describe learning measures for one group of participants. They are not
household financial results, and they do not show savings or other financial outcomes.</p>
{ul(limitations, "small")}
<div class="grow"></div>
<div class="two" style="margin-top:0.1in">
 <div>{field("Prepared by (Billix)")}<p class="note">Name, title and date</p></div>
 <div>{field("Reviewed by (organization)")}<p class="note">Name, title and date</p></div>
</div>"""
    return Doc("billix-sample-outcomes-report", "Sample Program Outcomes Report (Illustrative)", "Sample Outcomes Report",
               "Sample report format",
               "Illustrative sample of the Billix program outcomes report format. Not actual client results.",
               [p1, p2, p3], (2, 3), label=SAMPLE_LABEL)


# =============================================================== 5. sample lesson: electric bill
D = Decimal
CENT = D("0.01")


def money(x):
    return Decimal(x).quantize(CENT, ROUND_HALF_UP)


def usd(x):
    return f"${x:,.2f}"


def cents(rate):  # $/kWh -> "10.500¢"
    return f"{rate * 100:.3f}¢"


def fmt_date(d, year=True):
    return f"{d:%b} {d.day}, {d.year}" if year else f"{d:%b} {d.day}"


def bill_math(kwh, r):
    """Every charge on the fictional bill, rounded to cents line by line."""
    lines_ = {
        "supply": money(kwh * r["supply"]),
        "cust": money(r["cust"]),
        "dist": money(kwh * r["dist"]),
        "trans": money(kwh * r["trans"]),
        "eff": money(kwh * r["eff"]),
        "storm": money(kwh * r["storm"]),
    }
    t = dict(lines_)
    t["supply_total"] = lines_["supply"]
    t["delivery_total"] = lines_["cust"] + lines_["dist"] + lines_["trans"]
    t["riders_total"] = lines_["eff"] + lines_["storm"]
    t["before_tax"] = t["supply_total"] + t["delivery_total"] + t["riders_total"]
    t["franchise"] = money(t["before_tax"] * r["franchise"])
    t["tax"] = money(t["before_tax"] * r["tax"])
    t["taxes_total"] = t["franchise"] + t["tax"]
    t["total"] = t["before_tax"] + t["taxes_total"]
    return t


NOW = dict(start=date(2026, 10, 3), end=date(2026, 11, 3), prev=48215, cur=48865,
           supply=D("0.10500"), cust=D("10.00"), dist=D("0.05500"), trans=D("0.01500"),
           eff=D("0.00400"), storm=D("0.00300"), franchise=D("0.02"), tax=D("0.06"))
LAST = dict(start=date(2025, 10, 3), end=date(2025, 11, 2), kwh=600,
            supply=D("0.09800"), cust=D("10.00"), dist=D("0.05200"), trans=D("0.01400"),
            eff=D("0.00400"), storm=D("0"), franchise=D("0.02"), tax=D("0.06"))
STATEMENT_DATE, DUE_DATE = date(2026, 11, 6), date(2026, 11, 27)
PREV_BALANCE, PAYMENT_DATE = D("124.18"), date(2026, 10, 24)
HISTORY = [("N", 600), ("D", 690), ("J", 760), ("F", 720), ("M", 610), ("A", 520), ("M", 480),
           ("J", 590), ("J", 740), ("A", 770), ("S", 640), ("O", 560), ("N", 650)]   # Nov 2025 .. Nov 2026
HEATER_W, HEATER_H, HEATER_DAYS = 1500, 3, 30


def lesson_numbers():
    kwh = NOW["cur"] - NOW["prev"]
    days = (NOW["end"] - NOW["start"]).days
    last_days = (LAST["end"] - LAST["start"]).days
    b = bill_math(kwh, NOW)
    lb = bill_math(LAST["kwh"], LAST)
    n = dict(kwh=kwh, days=days, last_days=last_days, b=b, lb=lb)
    n["balance_forward"] = PREV_BALANCE - PREV_BALANCE
    n["amount_due"] = n["balance_forward"] + b["total"]
    n["kwh_day"] = (D(kwh) / days).quantize(D("0.1"), ROUND_HALF_UP)
    n["last_kwh_day"] = (D(LAST["kwh"]) / last_days).quantize(D("0.1"), ROUND_HALF_UP)
    n["cost_day"] = money(b["total"] / days)
    n["last_cost_day"] = money(lb["total"] / last_days)
    n["supply_c"] = (b["supply_total"] / kwh * 100).quantize(D("0.01"), ROUND_HALF_UP)
    n["delivery_c"] = (b["delivery_total"] / kwh * 100).quantize(D("0.01"), ROUND_HALF_UP)
    n["delivery_nofix_c"] = ((b["delivery_total"] - b["cust"]) / kwh * 100).quantize(D("0.01"), ROUND_HALF_UP)
    n["allin_c"] = (b["total"] / kwh * 100).quantize(D("0.1"), ROUND_HALF_UP)
    n["last_allin_c"] = (lb["total"] / LAST["kwh"] * 100).quantize(D("0.1"), ROUND_HALF_UP)
    n["heater_kwh"] = D(HEATER_W) / 1000 * HEATER_H * HEATER_DAYS
    n["heater_cost"] = money(n["heater_kwh"] * n["allin_c"] / 100)
    n["increase"] = b["total"] - lb["total"]

    # The fictional bill must agree with itself.
    assert (kwh, days, last_days) == (650, 31, 30)
    assert b["supply_total"] == D("68.25") and b["delivery_total"] == D("55.50") and b["riders_total"] == D("4.55")
    assert b["before_tax"] == D("128.30") and b["franchise"] == D("2.57") and b["tax"] == D("7.70")
    assert b["taxes_total"] == D("10.27") and b["total"] == D("138.57") and n["amount_due"] == D("138.57")
    assert lb["supply_total"] == D("58.80") and lb["delivery_total"] == D("49.60") and lb["riders_total"] == D("2.40")
    assert lb["before_tax"] == D("110.80") and lb["total"] == D("119.67") and lb["storm"] == 0
    assert n["balance_forward"] == 0 and n["increase"] == D("18.90")
    assert (n["kwh_day"], n["last_kwh_day"]) == (D("21.0"), D("20.0"))
    assert (n["cost_day"], n["last_cost_day"]) == (D("4.47"), D("3.99"))
    assert (n["supply_c"], n["delivery_c"], n["delivery_nofix_c"]) == (D("10.50"), D("8.54"), D("7.00"))
    assert (n["allin_c"], n["last_allin_c"]) == (D("21.3"), D("19.9"))
    assert n["heater_kwh"] == 135 and n["heater_cost"] == D("28.76")
    assert HISTORY[0][1] == LAST["kwh"] and HISTORY[-1][1] == kwh and len(HISTORY) == 13
    assert (DUE_DATE - STATEMENT_DATE).days == 21 and NOW["end"] < STATEMENT_DATE
    return n


def usage_chart():
    w, h, top, base, pad = 340, 108, 18, 88, 14
    bw = 17
    gap = (w - 2 * pad - 13 * bw) / 12
    vmax = 800
    parts = []
    for i, (m, v) in enumerate(HISTORY):
        x = pad + i * (bw + gap)
        bh = (base - top) * v / vmax
        hi = i in (0, len(HISTORY) - 1)
        parts.append(f'<rect x="{x:.1f}" y="{base - bh:.1f}" width="{bw}" height="{bh:.1f}" fill="{"#163f3b" if hi else "#b7c2bf"}"/>')
        parts.append(f'<text x="{x + bw / 2:.1f}" y="{base + 13}" text-anchor="middle" font-size="11.5" fill="#17312e">{m}</text>')
        if hi:
            parts.append(f'<text x="{x + bw / 2:.1f}" y="{base - bh - 4:.1f}" text-anchor="middle" font-size="11.5" '
                         f'font-weight="700" fill="#17312e">{v}</text>')
    parts.append(f'<line x1="0" y1="{base}" x2="{w}" y2="{base}" stroke="#17312e" stroke-width="1"/>')
    desc = ", ".join(f"{v}" for _, v in HISTORY)
    return (f'<svg viewBox="0 0 {w} {h}" width="100%" role="img" aria-label="Fictional usage history in kWh, '
            f'November 2025 to November 2026: {desc}" style="font-family:var(--sans);display:block">{"".join(parts)}</svg>')


def lesson():
    n = lesson_numbers()
    b, lb = n["b"], n["lb"]
    kwh = n["kwh"]

    # ---------------- page 1: overview
    outline = [("Welcome and warm-up question", 5), ("Key terms", 15), ("Guided bill reading", 20),
               ("Practical exercise", 20), ("Knowledge check", 10), ("Next steps and questions", 5)]
    total_min = sum(m for _, m in outline)
    assert 60 <= total_min <= 90 and total_min == 75
    outline_tbl = table(["Part", "Activity", "Minutes"],
                        [[str(i), a, str(m)] for i, (a, m) in enumerate(outline, 1)], num=(2,),
                        extra_row=f'<tr class="total"><td></td><td>Total</td><td class="num">{total_min}</td></tr>')
    objectives = [
        "find the amount due, due date, service period and number of days on an electric bill;",
        "explain what a kilowatt-hour (kWh) measures and find the household’s usage;",
        "tell whether a meter reading was actual or estimated;",
        "tell apart supply charges, delivery charges, the fixed customer charge, riders, and taxes and fees;",
        "use three checks to understand why a bill changed;",
        "prepare questions before contacting the utility, and know where to go next.",
    ]
    glance = ('<dl class="facts">'
              "<dt>Audience</dt><dd>Adults and young adults who pay, or will soon pay, a household electric bill</dd>"
              f"<dt>Length</dt><dd>About {total_min} minutes; fits a 60–90 minute workshop</dd>"
              "<dt>Format</dt><dd>Live virtual or in person</dd>"
              "<dt>Materials</dt><dd>This handout, a pencil and a calculator (optional)</dd>"
              "<dt>Workshop topic</dt><dd>Understanding Your Electric Bill</dd>"
              "</dl>")
    p1 = f"""
<h1>Understanding Your Electric Bill<span class="sub">Sample lesson from the Billix workshop curriculum</span></h1>
<p class="lede">Part of an electric bill depends on how much electricity the home used, part on the prices the utility
charges, and a few lines stay the same no matter what. This lesson walks participants through a fictional bill, line
by line, so they can read their own with confidence.</p>
<div class="split">
 <div>
  <h2>Learning objectives</h2>
  <p class="small" style="margin-bottom:0.03in">This lesson is designed to help participants:</p>
  {ul(objectives, "serif")}
  <h2>Lesson outline</h2>
  {outline_tbl}
 </div>
 <aside class="side">
  <h2>At a glance</h2>
  {glance}
  <h2>Warm-up question</h2>
  <p class="small">“Think about the last time a bill was higher than you expected. What did you do first?” Invite a few
  answers. There is no wrong answer; the lesson returns to this question at the end.</p>
 </aside>
</div>
<h2>Facilitator notes</h2>
<ul class="small">
 <li>Use the fictional Anytown Electric bill on page 3. Do not ask participants to share their own bills, account
 numbers or balances.</li>
 <li>Bill layouts, names for charges and consumer rules vary by state and by utility. Encourage participants to
 compare what they learn with their own bill and their utility’s published rate schedule.</li>
 <li>All rates on the sample bill are fictional. They are not typical or average rates and should not be quoted as such.</li>
 <li>The answer guide on page 8 can be removed before printing participant copies.</li>
 <li>This lesson is educational. It does not provide individual financial, legal or tax advice.</li>
</ul>"""

    # ---------------- page 2: key terms
    terms = [
        ("Kilowatt-hour (kWh)", "The unit most electric bills use to measure how much electricity you used. One kWh is the "
                                "energy used by a 1,000-watt device running for one hour."),
        ("Service period", "The dates the bill covers, also called the billing period. Periods are usually about a month but "
                           "can run several days longer or shorter."),
        ("Meter reading", "The number on the meter at the start and end of the service period. The difference is your usage."),
        ("Estimated reading", "A reading the utility calculates, usually from past usage, when it could not get an actual "
                              "reading. Often marked “E,” “Est.” or “Estimated,” and corrected when the meter is actually read."),
        ("Supply charge", "The part of the bill that pays for the electricity itself. Also called generation or energy."),
        ("Delivery charge", "The part that pays for moving electricity to your home: poles, wires, substations, meters and "
                            "the local utility’s operations. Often split into distribution and transmission."),
        ("Customer charge", "A fixed monthly amount you pay no matter how much electricity you use. It covers costs such as "
                            "meters, billing and customer service."),
        ("Rider", "A separate, regulator-approved charge or credit that recovers a specific cost, such as fuel, storm "
                  "recovery or energy-efficiency programs. Riders can go up or down."),
        ("Franchise fee", "A fee a local government charges a utility for using public streets. It often appears near the "
                          "bottom of the bill as a percentage."),
        ("Rate schedule (tariff)", "The utility’s approved list of prices and charges. It is public and explains each line."),
        ("Budget billing", "A payment plan that spreads expected yearly costs into similar monthly payments, with periodic "
                           "settling up against actual use."),
        ("State utility commission", "The state agency that reviews rates for investor-owned utilities and handles "
                                     "complaints the utility cannot resolve."),
    ]
    terms_tbl = table(["Term", "What it means"], terms, row_head=True)
    p2 = f"""
<h2 style="margin-top:0.08in">Key terms</h2>
<p class="small">Definitions are consistent with the Billix glossary at {SITE}/glossary.</p>
{terms_tbl}
<h2>How an electric bill is built</h2>
<div class="formula" aria-label="Usage in kWh times per-kWh rates, plus fixed monthly charges, plus riders, plus taxes and fees, equals current charges">
 <span>Usage (kWh) &times; per-kWh rates</span><em>+</em><span>Fixed monthly charges</span><em>+</em><span>Riders</span><em>+</em><span>Taxes and fees</span><em>=</em><span><b>Current charges</b></span>
</div>
<div class="two" style="margin-top:0.12in">
 <div class="callout"><b style="font-family:var(--sans)">Supply and delivery: a pizza order.</b> Supply is the pizza:
 the electricity itself. Delivery is the car and the driver: the lines, poles, substations and meter that bring it to
 your home. Some bills show them in separate sections; others blend them, but both costs are in there.</div>
 <div class="callout"><b style="font-family:var(--sans)">Fixed and usage-based charges.</b> Usage-based charges rise
 and fall with your kWh. Fixed charges, like the customer charge, stay the same even in a month when you use very
 little. That is why a low-use bill can still feel high.</div>
</div>
<h2>Three checks when a bill is higher than expected</h2>
{ol([
        "<b>Compare with the same month last year, not last month.</b> Weather drives much of the change in home "
        "electricity use. Compare the number of days too: a 33-day bill covers more use than a 28-day bill.",
        "<b>Look for a rate change.</b> For investor-owned utilities, base-rate increases go through a review at the state utility commission, while "
        "riders such as fuel adjustments can change more often. Compare the per-kWh prices with last year’s bill.",
        "<b>Look for an estimated reading.</b> If estimates ran low for several months, the next actual reading can "
        "produce a larger catch-up bill. States set different limits on catch-up billing.",
    ], "serif")}"""

    # ---------------- page 3: the sample bill
    mk = lambda k: f'<span class="mk" aria-label="Marker {k}">{k}</span>'
    acct = table(["Account summary", "Amount"], [
        ["Previous balance", usd(PREV_BALANCE)],
        [f"Payment received {fmt_date(PAYMENT_DATE, False)}, thank you", f"&minus;{usd(PREV_BALANCE)}"],
        ["Balance forward", usd(n["balance_forward"])],
        ["Current charges", usd(b["total"])],
    ], num=(1,), extra_row=f'<tr class="total"><td>Amount due</td><td class="num">{usd(n["amount_due"])}</td></tr>')
    meter = table(["Meter", "Read date", "Reading", "Type"], [
        ["SAMPLE-01", fmt_date(NOW["start"], False), f"{NOW['prev']:,}", "A"],
        ["", fmt_date(NOW["end"], False), f"{NOW['cur']:,}", "A"],
    ], num=(2,), extra_row=f'<tr class="total"><td colspan="2">Usage this period</td><td class="num">{kwh} kWh</td><td></td></tr>')

    def charge_rows(rows, total_label, total):
        body = "".join(f'<tr><td>{a}</td><td>{q}</td><td class="num">{usd(v)}</td></tr>' for a, q, v in rows)
        return (f'<table><thead><tr><th scope="col">Charge</th><th scope="col">Calculation</th><th scope="col" class="num">Amount</th></tr></thead>'
                f'<tbody>{body}<tr class="total"><td colspan="2">{total_label}</td><td class="num">{usd(total)}</td></tr></tbody></table>')

    supply = charge_rows([("Energy supply", f"{kwh} kWh &times; {cents(NOW['supply'])}", b["supply"])], "Total supply", b["supply_total"])
    delivery = charge_rows([
        ("Customer charge", "Fixed monthly", b["cust"]),
        ("Distribution", f"{kwh} kWh &times; {cents(NOW['dist'])}", b["dist"]),
        ("Transmission", f"{kwh} kWh &times; {cents(NOW['trans'])}", b["trans"])], "Total delivery", b["delivery_total"])
    riders = charge_rows([
        ("Efficiency program", f"{kwh} kWh &times; {cents(NOW['eff'])}", b["eff"]),
        ("Storm recovery", f"{kwh} kWh &times; {cents(NOW['storm'])}", b["storm"])], "Total riders", b["riders_total"])
    taxes = charge_rows([
        ("Franchise fee", f"{NOW['franchise'] * 100:.1f}% of {usd(b['before_tax'])}", b["franchise"]),
        ("State sales tax", f"{NOW['tax'] * 100:.1f}% of {usd(b['before_tax'])}", b["tax"])], "Total taxes and fees", b["taxes_total"])

    p3 = f"""
<h2 style="margin-top:0.08in">The sample bill</h2>
<p class="small">Numbered markers {mk(1)} to {mk(8)} show where to look for each step of the guided activity on the next page.</p>
<div class="bill">
 <div class="top">
  <div class="utility">Anytown Electric<small>Fictional utility for practice &middot; anytown-electric.example</small></div>
  <div style="text-align:right"><div class="flag">Sample bill — fictional data</div>
   <div style="margin-top:5px">Statement date <b>{fmt_date(STATEMENT_DATE)}</b><br>Account <b>0000-0000-00 (sample)</b></div></div>
 </div>
 <div class="grid">
  <div>
   <div style="margin-top:0.02in"><b>Alex Sample</b><br>100 Example Avenue, Apt 2B<br>Anytown</div>
   <h4>{mk(2)} Meter reading and usage</h4>
   {meter}
   <p class="small" style="margin:3px 0 0">Type: A = actual reading, E = estimated reading. Average daily use: {n["kwh_day"]} kWh.</p>
   <h4>{mk(3)} Usage history (kWh)</h4>
   {usage_chart()}
   <p class="small" style="margin:2px 0 0">Same month last year: {LAST["kwh"]} kWh over {n["last_days"]} days.</p>
  </div>
  <div>
   <div class="amount">
    <h4 style="margin-top:0">{mk(1)} Amount due</h4>
    <div class="due">{usd(n["amount_due"])}</div>
    Due by <b>{fmt_date(DUE_DATE)}</b><br>
    Service period <b>{fmt_date(NOW["start"], False)} – {fmt_date(NOW["end"])}</b> ({n["days"]} days)
   </div>
   <div style="margin-top:0.08in">{acct}</div>
  </div>
 </div>
 <div class="two" style="gap:0.2in">
  <div><h4>{mk(4)} Supply charges</h4>{supply}<h4>{mk(5)} Delivery charges</h4>{delivery}</div>
  <div><h4>{mk(6)} Riders and adjustments</h4>{riders}<h4>{mk(7)} Taxes and fees</h4>{taxes}
   <table style="margin-top:0.08in"><tbody><tr class="total"><td>Total current charges</td><td class="num">{usd(b["total"])}</td></tr></tbody></table></div>
 </div>
 <h4>{mk(8)} Messages</h4>
 <div class="msg">
  <b>Rate notice:</b> New delivery rates approved by the state utility commission took effect
  October 1. A storm recovery charge has appeared on bills since June. Rate schedules are available at anytown-electric.example.<br>
  <b>Need help paying?</b> Ask about budget billing, payment arrangements and energy assistance programs before your due date.
 </div>
 <p class="small" style="margin:0.06in 0 0"><b>Sample bill — fictional data.</b> All names, numbers, rates and dates are
 fictional and for practice only. They are not typical or average rates.</p>
</div>"""

    # ---------------- page 4: guided activity
    guided = [
        (1, "Confirm the basics", "What is the amount due, and when is it due? What dates does the bill cover, and how many days is that?", 2),
        (2, "Find the usage", "What were the two meter readings? How many kWh did the household use?", 1),
        (2, "Actual or estimated?", "Look at the reading type. Was this an actual or an estimated reading? Why does that matter?", 2),
        (3, "Compare with the same month last year", "How many kWh did the household use in the same month last year, and over how many days? Why compare with last year instead of last month?", 2),
        (4, "Find the supply charge", "What is the supply rate per kWh, and what is the total supply charge?", 1),
        (5, "Separate delivery", "What is the fixed customer charge? What are the per-kWh distribution and transmission rates? What is the total delivery charge?", 2),
        (6, "Scan the riders", "List each rider. What kind of cost does each one recover?", 1),
        (7, "Review taxes, fees and the total", "How are the franchise fee and sales tax calculated? What are the total current charges?", 1),
        (8, "Read the messages", "Which message could help explain a change in this bill? Which one points to help with paying?", 2),
    ]
    g_html = "".join(
        f'<div class="q"><div class="stem"><span class="mk">{m}</span> <span class="qn">Step {i}.</span>{t}{"" if t.endswith("?") else "."} '
        f'<span style="font-weight:400">{q}</span></div>{lines(k)}</div>'
        for i, (m, t, q, k) in enumerate(guided, 1))
    p4 = f"""
<h2 style="margin-top:0.08in">Guided activity: read the sample bill</h2>
<p class="serif">Work through the steps in order, with a partner or as a group. Each step points to a numbered marker on
the sample bill. The steps follow the reading method in the Billix electricity guide.</p>
{g_html}"""

    # ---------------- page 5: practical exercise
    compare = table(["Item", "This year", "Last year"], [
        ["Service period", f"{fmt_date(NOW['start'], False)}–{fmt_date(NOW['end'], False)}, {NOW['end'].year} ({n['days']} days)",
         f"{fmt_date(LAST['start'], False)}–{fmt_date(LAST['end'], False)}, {LAST['end'].year} ({n['last_days']} days)"],
        ["Usage", f"{kwh} kWh (actual)", f"{LAST['kwh']} kWh (actual)"],
        ["Supply rate", cents(NOW["supply"]) + " per kWh", cents(LAST["supply"]) + " per kWh"],
        ["Distribution rate", cents(NOW["dist"]) + " per kWh", cents(LAST["dist"]) + " per kWh"],
        ["Transmission rate", cents(NOW["trans"]) + " per kWh", cents(LAST["trans"]) + " per kWh"],
        ["Customer charge", usd(b["cust"]), usd(lb["cust"])],
        ["Efficiency program", cents(NOW["eff"]) + " per kWh", cents(LAST["eff"]) + " per kWh"],
        ["Storm recovery", cents(NOW["storm"]) + " per kWh", "None"],
        ["Taxes and fees", "2% + 6%", "2% + 6%"],
        ["Total charges", usd(b["total"]), usd(lb["total"])],
        ["kWh per day", '<span class="blankcell"></span>', '<span class="blankcell"></span>'],
        ["Cost per day", '<span class="blankcell"></span>', '<span class="blankcell"></span>'],
    ], cls="compare", row_head=True)
    p5 = f"""
<h2 style="margin-top:0.08in">Practical exercise</h2>
<h3>Part A. Why is this bill higher than last year’s?</h3>
<p class="serif">This year’s bill is {usd(b["total"])}; the same month last year was {usd(lb["total"])}. Use the
summary (fictional data) and the three checks from page 2.</p>
<div class="two" style="grid-template-columns:1.15fr 1fr">
 <div>{compare}</div>
 <div>
  <div class="q"><div class="stem"><span class="qn">A1.</span><span style="font-weight:400">Fill in kWh per day (usage ÷ days) and cost per day (total ÷ days) for both bills.</span></div></div>
  <div class="q"><div class="stem"><span class="qn">A2.</span><span style="font-weight:400">Did the household use more electricity per day this year? About how much more?</span></div>{lines(1)}</div>
  <div class="q"><div class="stem"><span class="qn">A3.</span><span style="font-weight:400">Which per-kWh rates went up? Was a new charge added?</span></div>{lines(2)}</div>
  <div class="q"><div class="stem"><span class="qn">A4.</span><span style="font-weight:400">In one or two sentences, explain why this bill is higher.</span></div>{lines(2)}</div>
 </div>
</div>
<h3>Part B. Supply and delivery per kWh</h3>
<div class="q"><div class="stem"><span class="qn">B1.</span><span style="font-weight:400">Divide total supply by kWh used. Supply costs</span> <span class="blankcell"></span> <span style="font-weight:400">cents per kWh.</span></div></div>
<div class="q"><div class="stem"><span class="qn">B2.</span><span style="font-weight:400">Divide total delivery by kWh used. Delivery costs</span> <span class="blankcell"></span> <span style="font-weight:400">cents per kWh.</span></div></div>
<div class="q"><div class="stem"><span class="qn">B3.</span><span style="font-weight:400">The customer charge is part of delivery. Why does it raise delivery’s per-kWh number in a low-use month?</span></div>{lines(1)}</div>
<h3>Part C. What does one appliance add?</h3>
<div class="q"><div class="stem"><span class="qn">C1.</span><span style="font-weight:400">A {HEATER_W:,}-watt space heater runs {HEATER_H} hours a day for {HEATER_DAYS} days. How many kWh is that? (Watts ÷ 1,000 × hours × days)</span></div>{lines(1)}</div>
<div class="q"><div class="stem"><span class="qn">C2.</span><span style="font-weight:400">Divide the bill’s total current charges by its kWh to get an all-in price per kWh. Use it to estimate what the heater adds to a month’s bill.</span></div>{lines(1)}</div>
<h3>Part D. Prepare to contact the utility</h3>
<p class="serif">Before calling, have the bill, the account number and the meter reading in front of you. Example
questions: Was this reading actual or estimated? Which rate schedule is my account on? Did any rates or riders change?
Write two questions you would ask about this bill:</p>
{lines(2)}"""

    # ---------------- page 6: knowledge check
    quiz = [
        ("What does a kilowatt-hour (kWh) measure?",
         ["The price of electricity", "The amount of electricity used", "The number of days in the billing period", "The size of the meter"], 1,
         "A kWh is a unit of electricity use: a 1,000-watt device running for one hour."),
        ("Which charge do you usually pay even in a month when you use no electricity?",
         ["Supply charge", "Transmission charge", "Customer charge", "Storm recovery charge"], 2,
         "The customer charge is a fixed monthly amount."),
        ("The supply charge pays for:",
         ["The electricity itself", "Poles and wires", "Late payments", "The meter"], 0,
         "Supply (generation or energy) is the electricity itself; delivery moves it to your home."),
        ("The delivery charge pays for:",
         ["Electricity bought from a power plant", "Moving electricity to your home over lines, poles and substations",
          "State sales tax", "Budget billing"], 1,
         "Delivery covers the local grid and the utility’s operations."),
        ("An “E” or “Est.” next to a meter reading usually means:",
         ["Extra charge", "Estimated reading", "Energy efficiency", "Early payment"], 1,
         "Estimated readings are corrected when the meter is actually read, which can change a later bill."),
        ("Why compare a bill with the same month last year rather than last month?",
         ["Rates never change within a year", "Weather drives much of the change in electricity use",
          "Last month’s bill is always estimated", "Utilities require it"], 1,
         "Heating and cooling make seasons very different, so the same month is a fairer comparison."),
        ("A 33-day bill and a 28-day bill:",
         ["Can be compared directly", "Should be compared per day", "Always cost the same", "Are both estimated"], 1,
         "Dividing kWh and cost by the number of days makes the comparison fair."),
        ("A rider on an electric bill is:",
         ["A fee for paying late", "A separate, regulator-approved charge or credit for a specific cost",
          "A discount for new customers", "The meter reader’s visit"], 1,
         "Riders recover specific costs such as fuel, storm recovery or efficiency programs, and can go up or down."),
        ("In a state where you can choose an electricity supplier, switching suppliers changes:",
         ["Only the supply part of the bill", "Only the delivery part", "Both supply and delivery", "Only taxes"], 0,
         "Delivery is always paid to the local utility, whichever supplier you use."),
        ("If a bill still looks wrong after you contact your investor-owned utility, you can usually:",
         ["Stop paying all bills", "File a complaint with the state utility commission", "Ask a neighbor’s utility",
          "Wait a year"], 1,
         "State commissions oversee investor-owned utilities. City-owned utilities and co-ops are often overseen locally."),
    ]
    assert len(quiz) == 10 and all(0 <= a < len(o) for _, o, a, _ in quiz)
    letters = "abcd"
    q_html = "".join(
        f'<div class="q"><div class="stem"><span class="qn">{i}.</span>{q}</div>'
        f'<ol class="opts">{"".join(f"<li>{o}</li>" for o in opts)}</ol></div>'
        for i, (q, opts, _, _) in enumerate(quiz, 1))
    p6 = f"""
<h2 style="margin-top:0.08in">Knowledge check</h2>
<p class="serif">Circle the best answer. The same questions can be used before and after the lesson to see what changed.</p>
{q_html}
<div class="field" style="margin-top:0.04in"><span class="k">Number correct (out of 10)</span><span class="v" style="flex:0 0 0.8in"></span></div>
<h3 style="margin-top:0.14in">Reflection</h3>
<p class="small" style="margin:0">One thing I will check on my next electric bill:</p>
{lines(2)}"""

    # ---------------- page 7: next steps
    p7 = f"""
<h2 style="margin-top:0.08in">Suggested next steps</h2>
<p class="serif">Back to the warm-up question: when a bill is higher than expected, a good first step is to read it,
not just pay it. Participants can keep practicing with free, public Billix resources.</p>
{table(["Next step", "Where to find it"], [
        ["Read the full line-by-line guide to electric bills", f'<a href="https://{SITE}/learn/how-to-read-your-electric-bill">{SITE}/learn/how-to-read-your-electric-bill</a>'],
        ["Learn more about the two halves of the bill", f'<a href="https://{SITE}/learn/supply-vs-delivery-charges">{SITE}/learn/supply-vs-delivery-charges</a>'],
        ["Estimate a bill or one appliance at your own rates", f'<a href="https://{SITE}/tools/electricity-cost">{SITE}/tools/electricity-cost</a>'],
        ["Compare two electricity plans", f'<a href="https://{SITE}/compare/electricity-plans">{SITE}/compare/electricity-plans</a>'],
        ["Look up your state’s utility bill guide and assistance programs", f'<a href="https://{SITE}/states">{SITE}/states</a>'],
        ["Look up any unfamiliar billing term", f'<a href="https://{SITE}/glossary">{SITE}/glossary</a>'],
    ], row_head=True)}
<h2>Try it on your own bill</h2>
{ol([
        "Find the amount due, the due date, the service period and the number of days.",
        "Find your usage in kWh, and check whether the reading was actual or estimated.",
        "Compare kWh per day and cost per day with the same month last year.",
        "Separate supply from delivery, and note the customer charge.",
        "List the riders, taxes and fees, and anything that changed since last year.",
        "Read the messages and inserts. Rate notices often explain a change before you see it in the numbers.",
    ], "serif")}
<h2>If a bill is hard to pay or still looks wrong</h2>
<ul class="serif">
 <li><b style="font-family:var(--sans)">Start with the utility.</b> Ask for an explanation in writing, and ask about
 budget billing or a payment arrangement before the due date.</li>
 <li><b style="font-family:var(--sans)">Look into assistance.</b> The federal Low Income Home Energy Assistance Program
 (LIHEAP) funds state programs that help eligible households with home energy bills [1]. Eligibility and timing vary
 by state.</li>
 <li><b style="font-family:var(--sans)">Escalate in order.</b> Investor-owned utilities are regulated by state public
 utility commissions, which handle complaints the utility cannot resolve; NARUC lists every state commission [2].
 City-owned utilities and cooperatives are often overseen by a local board instead.</li>
</ul>
<div class="grow"></div>
<h3>Sources</h3>
<ol class="small">
 <li>Low Income Home Energy Assistance Program (LIHEAP). U.S. Department of Health and Human Services, Administration for
 Children and Families. acf.gov/ocs/programs-services/liheap. Accessed October 13, 2026.</li>
 <li>Regulatory Commissions. National Association of Regulatory Utility Commissioners (NARUC).
 naruc.org/about-naruc/our-mission/regulatory-commissions. Accessed October 13, 2026.</li>
</ol>
<p class="note">Explanations in this lesson are based on Billix’s published guides, which cite primary sources and follow
published editorial standards. {SPANISH} This lesson is educational and is not financial, legal or tax advice.</p>"""

    # ---------------- page 8: answer guide (facilitator)
    g_ans = [
        f"{usd(n['amount_due'])}, due {fmt_date(DUE_DATE)}. Service period {fmt_date(NOW['start'], False)} – {fmt_date(NOW['end'])}: {n['days']} days.",
        f"{NOW['prev']:,} and {NOW['cur']:,}. Usage: {NOW['cur']:,} − {NOW['prev']:,} = {kwh} kWh.",
        "Actual (type A). An estimated reading is corrected later, which can make a later bill higher or lower.",
        f"{LAST['kwh']} kWh over {n['last_days']} days. Weather drives much of the change in use, so the same season is a fairer comparison.",
        f"{cents(NOW['supply'])} per kWh; total supply {usd(b['supply_total'])} ({kwh} × {cents(NOW['supply'])}).",
        f"Customer charge {usd(b['cust'])}; distribution {cents(NOW['dist'])} and transmission {cents(NOW['trans'])} per kWh; total delivery {usd(b['delivery_total'])}.",
        f"Energy efficiency program ({usd(b['eff'])}) and storm recovery ({usd(b['storm'])}): specific, regulator-approved costs. Total riders {usd(b['riders_total'])}.",
        f"Each is a percentage of the {usd(b['before_tax'])} in charges: 2.0% = {usd(b['franchise'])} and 6.0% = {usd(b['tax'])}. Total current charges {usd(b['total'])}.",
        "The rate notice (new rates from October 1; storm recovery charge since June) explains part of the change. The second message points to budget billing, payment arrangements and assistance.",
    ]
    ex_ans = [
        f"<b>A1.</b> kWh per day: {kwh} ÷ {n['days']} ≈ {n['kwh_day']} this year; {LAST['kwh']} ÷ {n['last_days']} = {n['last_kwh_day']} last year. "
        f"Cost per day: {usd(b['total'])} ÷ {n['days']} ≈ {usd(n['cost_day'])}; {usd(lb['total'])} ÷ {n['last_days']} ≈ {usd(n['last_cost_day'])}.",
        f"<b>A2.</b> Yes, slightly: about {n['kwh_day'] - n['last_kwh_day']} kWh more per day.",
        f"<b>A3.</b> Supply ({cents(LAST['supply'])} to {cents(NOW['supply'])}), distribution ({cents(LAST['dist'])} to {cents(NOW['dist'])}) "
        f"and transmission ({cents(LAST['trans'])} to {cents(NOW['trans'])}) went up, and a storm recovery charge was added.",
        f"<b>A4.</b> The bill is {usd(n['increase'])} higher because it covers one more day, the household used a little more per day, "
        "and rates rose, with a new rider added. Checks 1 and 2 explain the change; check 3 rules out an estimated reading, because both readings were actual.",
        f"<b>B1.</b> {usd(b['supply_total'])} ÷ {kwh} = {n['supply_c']} cents per kWh.",
        f"<b>B2.</b> {usd(b['delivery_total'])} ÷ {kwh} ≈ {n['delivery_c']} cents per kWh (or {n['delivery_nofix_c']} cents without the fixed customer charge).",
        "<b>B3.</b> The customer charge stays the same however little is used, so in a low-use month it is spread over fewer kWh.",
        f"<b>C1.</b> {HEATER_W:,} ÷ 1,000 × {HEATER_H} × {HEATER_DAYS} = {n['heater_kwh']:.0f} kWh.",
        f"<b>C2.</b> All-in price: {usd(b['total'])} ÷ {kwh} ≈ {n['allin_c']} cents per kWh. Estimate: {n['heater_kwh']:.0f} kWh × "
        f"${n['allin_c'] / 100:.3f} ≈ {usd(n['heater_cost'])} a month. Note: fixed charges don’t grow with use, so this slightly overstates the cost; it is fine as a classroom estimate.",
        "<b>D.</b> Answers vary. Look for specific, polite questions tied to a line on the bill.",
    ]
    key = "".join(f"<li><b>{letters[a]}.</b> {why}</li>" for _, _, a, why in quiz)
    at_last = bill_math(kwh, LAST)["total"]          # this year's usage at last year's rates
    use_part, price_part = at_last - lb["total"], b["total"] - at_last
    assert at_last == D("128.73") and (use_part, price_part) == (D("9.06"), D("9.84"))
    assert use_part + price_part == n["increase"]
    p8 = f"""
<h2 style="margin-top:0.08in">Facilitator answer guide</h2>
<p class="small">All figures refer to the fictional Anytown Electric bill and are computed from its stated rates.</p>
<div class="two" style="grid-template-columns:1fr 1fr;gap:0.24in">
 <div>
  <h3>Guided activity</h3>
  {ol(g_ans, "small")}
  <h3>Knowledge check</h3>
  {ol([k for k in re.findall(r"<li>(.*?)</li>", key)], "small")}
 </div>
 <div>
  <h3>Practical exercise</h3>
  {ul(ex_ans, "plain small")}
  <h3>Discussion prompts</h3>
  {ul(["Which line on the sample bill surprised you most, and why?",
       "Which of the three checks would you try first on your own bill?",
       "What would you say first when calling a utility about a bill that looks wrong?"], "small")}
  <h3>Going further: usage or price?</h3>
  <p class="small">At last year’s rates, this year’s {kwh} kWh would have cost {usd(at_last)}. So about
  {usd(use_part)} of the {usd(n["increase"])} increase came from using more electricity (including the extra day),
  and about {usd(price_part)} from higher rates and the new storm recovery charge.</p>
 </div>
</div>"""
    return Doc("billix-sample-lesson-electric-bill", "Sample Lesson: Understanding Your Electric Bill", "Sample Lesson: Understanding Your Electric Bill",
               "Sample lesson",
               "A complete sample lesson with objectives, key terms, a fictional sample bill, a guided activity, an exercise, a knowledge check and an answer guide.",
               [p1, p2, p3, p4, p5, p6, p7, p8], (5, 8), dollars_ok=True)


# =============================================================== 6. household expense planning worksheet
def worksheet():
    named = ["Rent or mortgage", "Electricity", "Natural gas or heating fuel", "Water and sewer", "Internet", "Phone",
             "Trash and waste services"]
    rows = "".join(f'<tr><th scope="row" class="label">{e}</th><td></td><td></td><td></td><td></td></tr>' for e in named)
    rows += "".join('<tr><th scope="row" class="label">Other: <span class="writein"></span></th><td></td><td></td><td></td><td></td></tr>'
                    for _ in range(6))
    rows += '<tr class="total"><th scope="row">Estimated monthly total</th><td></td><td></td><td>$</td><td></td></tr>'
    tbl = ('<table><thead><tr><th scope="col" style="width:2.05in">Expense</th><th scope="col" style="width:1.45in">Who I pay</th>'
           '<th scope="col" style="width:0.85in">Due date</th><th scope="col" style="width:1.15in">Estimated monthly amount</th>'
           f'<th scope="col">Notes</th></tr></thead><tbody>{rows}</tbody></table>')
    p1 = f"""
<div class="ws">
<h1>Household Expense Planning Worksheet</h1>
<p class="lede">List your regular household bills, when each one is due and about how much it costs in a typical
month. Use recent bills or statements if you have them; if you don’t know an exact amount, write your best estimate.</p>
<div class="fields" style="margin-bottom:0.08in">{field("Month")}{field("Name (optional)")}</div>
{tbl}
<p class="note" style="margin-top:0.06in;font-size:9pt">Ideas for notes: autopay on or off, budget billing, a payment plan,
a promotional rate that ends soon, or a bill that changes a lot from month to month.</p>
</div>"""

    cal = '<div class="cal" aria-label="Calendar grid, days 1 to 31">' + "".join(f"<div>{d}</div>" for d in range(1, 32)) + "<div></div>" * 4 + "</div>"
    act_rows = "".join('<tr><td></td><td></td><td class="c"><span class="check" aria-label="checkbox"></span></td></tr>' for _ in range(6))
    actions = ('<table><thead><tr><th scope="col">Action item</th><th scope="col" style="width:1.2in">By when</th>'
               f'<th scope="col" class="c" style="width:0.6in">Done</th></tr></thead><tbody>{act_rows}</tbody></table>')
    p2 = f"""
<div class="ws">
<h2 style="margin-top:0.08in">Check your plan</h2>
<div class="fields" style="grid-template-columns:1fr;row-gap:0.04in">
 {field("A. Estimated monthly total (from page 1)", "$")}
 {field("B. Money available for these expenses this month", "$")}
 {field("C. B minus A", "$")}
</div>
<p class="note" style="font-size:9pt;margin-top:0.06in">If C is less than zero, use the action items below to plan
your next steps, such as asking a provider about a payment arrangement or looking into assistance programs.</p>
<h2>Due dates at a glance</h2>
<p class="small">Write each bill’s name on the day it is due.</p>
{cal}
<h2>My action items</h2>
<p class="small">Examples: call a provider about a payment arrangement; ask whether a meter reading was estimated;
set a reminder before a due date; look up utility assistance programs for your state; compare internet or phone plans.</p>
{actions}
<div class="grow"></div>
<p class="note" style="font-size:9pt;margin-top:0.08in">Free guides to every state’s utility bills and assistance
programs: <b>{SITE}/states</b>. Billing terms explained: <b>{SITE}/glossary</b>. This worksheet is for planning only and
is not financial advice.</p>
</div>"""
    return Doc("billix-household-expense-worksheet", "Household Expense Planning Worksheet", "Household Expense Planning Worksheet",
               "Participant worksheet",
               "A print-friendly worksheet for planning rent, utilities, internet, phone and other recurring household costs.",
               [p1, p2], (1, 2))


DOCS = [capability, pilot, services, outcomes, lesson, worksheet]


# =============================================================== checks
FORBIDDEN = [  # (pattern, flags) for wording that must never appear in these documents
    r"\brevolutionary\b", r"cutting[- ]edge", r"game[- ]changing", r"industry[- ]leading", r"world[- ]class",
    r"\bpre-revenue\b", r"\bstart-?up\b", r"\bUEI\b", r"\bCAGE\b", r"\bNAICS\b", r"SAM\.gov", r"\bSOC ?2\b",
    r"\bHIPAA\b", r"\bFedRAMP\b", r"\bshop\b", r"\bmerch", r"\be-?book\b", r"Bill of the Month", r"\bgiveaway\b",
    r"\btestimonial", r"\baward", r"\bcertified\b", r"\bguaranteed\b", r"\bpast performance\b", r"\bproven\b",
    r"\bclients? include\b", r"\bpartners? include\b",
]
EMOJI = re.compile("[\U0001F000-\U0001FAFF☀-➿⬀-⯿️]")


def lint_text(doc, text):
    problems = []
    flat = re.sub(r"\s+", " ", text)
    for pat in FORBIDDEN:
        acronym = re.sub(r"\\b|\\.|\?|\s", "", pat).isupper()
        if re.search(pat, flat, flags=0 if acronym else re.I):
            problems.append(f"forbidden wording /{pat}/")
    for m in re.finditer(r"guarantee", flat, re.I):
        before = flat[max(0, m.start() - 12):m.start()].lower()
        if "not " not in before and "no " not in before:
            problems.append(f"'guarantee' without negation near: {flat[max(0, m.start() - 40):m.end() + 20]!r}")
    if EMOJI.search(flat):
        problems.append("emoji or dingbat character")
    if not doc.dollars_ok and re.search(r"\$\s*\d", flat):
        problems.append("dollar amount in a document that must not show any")
    return problems


def chrome(*args, tries=3):
    """Run headless Chrome with a throwaway profile; retry if it stalls (it occasionally does)."""
    for attempt in range(1, tries + 1):
        with tempfile.TemporaryDirectory() as profile:
            try:
                return subprocess.run([CHROME, "--headless", "--disable-gpu", "--no-first-run", "--no-default-browser-check",
                                       f"--user-data-dir={profile}", "--allow-file-access-from-files", *args],
                                      check=True, capture_output=True, text=True, timeout=60)
            except subprocess.TimeoutExpired:
                if attempt == tries:
                    raise
                print(f"  (Chrome stalled, retrying {attempt}/{tries - 1})")


def prepare_assets():
    BUILD.mkdir(exist_ok=True)
    (BUILD / ".gitignore").write_text("*\n")
    logo = BUILD / "billix-logo.png"
    try:
        from PIL import Image
        with Image.open(LOGO_SRC) as im:
            im.thumbnail((240, 240), Image.LANCZOS)
            im.save(logo, optimize=True)
    except ImportError:  # Pillow missing: use the full-size logo
        logo.write_bytes(LOGO_SRC.read_bytes())


def build(doc, draft=False):
    src = BUILD / f"{doc.slug}.html"
    src.write_text(html(doc), encoding="utf-8")

    # 1. layout check in the browser: every page's content must fit its sheet
    dom = chrome("--virtual-time-budget=15000", "--dump-dom", src.as_uri()).stdout
    m = re.search(r'data-fit="([^"]*)"', dom)
    assert m, f"{doc.slug}: layout check did not run"
    report = []
    for item in m.group(1).split():
        page, over, fill, wide = (int(v) for v in item.split(":"))
        report.append(f"p{page} {fill}%" + (f" OVER {over}px" if over > 0 else "") + (" WIDE" if wide else ""))
        if not draft:
            assert over <= 0, f"{doc.slug}: page {page} overflows by {over}px"
            assert wide == 0, f"{doc.slug}: page {page} has content wider than its box"

    # 2. print with Chrome (outline from headings), then 3. metadata with pypdf
    raw = BUILD / f"{doc.slug}.chrome.pdf"
    chrome("--no-pdf-header-footer", "--generate-pdf-document-outline", "--virtual-time-budget=15000",
           f"--print-to-pdf={raw}", src.as_uri())
    writer = PdfWriter(clone_from=PdfReader(raw))
    writer.add_metadata({"/Title": doc.title, "/Author": "Billix LLC", "/Subject": doc.subject,
                         "/Keywords": "Billix, household bills, financial education, organizations",
                         "/Creator": "Billix org-docs build.py (headless Chrome)"})
    writer._root_object[NameObject("/Lang")] = TextStringObject("en-US")
    writer.create_viewer_preferences()
    writer.viewer_preferences.display_doctitle = True
    out_dir = BUILD / "draft" if draft else OUT
    out_dir.mkdir(parents=True, exist_ok=True)
    pdf = out_dir / f"{doc.slug}.pdf"
    with open(pdf, "wb") as fh:
        writer.write(fh)
    raw.unlink()

    # 4. verify the written PDF
    reader = PdfReader(pdf)
    pages = len(reader.pages)
    lo, hi = doc.page_range
    assert pages == len(doc.pages) and lo <= pages <= hi, f"{doc.slug}: {pages} pages, expected {lo}-{hi}"
    texts = [p.extract_text() or "" for p in reader.pages]
    for i, t in enumerate(texts, 1):
        flat = re.sub(r"\s+", " ", t)
        assert len(flat) > 300, f"{doc.slug}: page {i} has little extractable text"
        for must in (EMAIL, SITE, EDITION, f"Page {i} of {pages}", "Billix LLC"):
            assert must in flat, f"{doc.slug}: page {i} footer is missing {must!r}"
        if doc.label:
            assert doc.label in flat, f"{doc.slug}: page {i} is missing the label {doc.label!r}"
    problems = lint_text(doc, "\n".join(texts))
    if draft:
        for pr in problems:
            print(f"  ! {pr}")
    else:
        assert not problems, f"{doc.slug}: " + "; ".join(problems)
    meta = reader.metadata
    assert meta.title == doc.title and meta.author == "Billix LLC"
    outline = len(reader.outline)
    tagged = "/StructTreeRoot" in reader.trailer["/Root"]
    size = pdf.stat().st_size
    print(f"{pdf.relative_to(HERE if draft else WEB)}: {pages} page(s), {size / 1024:.0f} KB, outline {outline}, "
          f"tagged {'yes' if tagged else 'no'}, fill [{', '.join(report)}]")
    return pdf


def main(argv):
    """Usage: build.py [--draft] [slug-prefix ...]. --draft writes build/draft/*.pdf and reports
    layout problems instead of failing (for iterating on the layout)."""
    prepare_assets()
    draft = "--draft" in argv
    wanted = [a.lower() for a in argv if not a.startswith("--")]
    for make in DOCS:
        doc = make()
        if wanted and not any(doc.slug.replace("billix-", "").startswith(w) for w in wanted):
            continue
        build(doc, draft)


if __name__ == "__main__":
    main(sys.argv[1:])
