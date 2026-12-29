
import os
import requests
import json
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, EmailStr, Field
from fastapi.middleware.cors import CORSMiddleware

load_dotenv()

app = FastAPI(
    title="Campus Helpdesk API",
    description="Backend API for Campus Helpdesk",
    version="1.0.0"
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

FRAPPE_URL = os.getenv("FRAPPE_BASE_URL")
API_KEY = os.getenv("FRAPPE_API_KEY")
API_SECRET = os.getenv("FRAPPE_API_SECRET")

HEADERS = {
    "Authorization": f"token {API_KEY}:{API_SECRET}",
    "Content-Type": "application/json"
}

CATEGORY_MAPPING = {
    "Question": "Question",
    "Bug": "Bug",
    "Incident": "Incident"
}


class TicketCreate(BaseModel):
    title: str = Field(min_length=1, max_length=140)
    description: str = Field(min_length=1)
    category: str
    requester_email: EmailStr


@app.get("/")
def home():
    return {"message": "Campus Helpdesk API is running"}


@app.get("/health")
def health_check():
    return {"status": "healthy"}


@app.post("/api/tickets")
def create_ticket(ticket: TicketCreate):

    title = ticket.title.strip()
    description = ticket.description.strip()

    if not title:
        raise HTTPException(status_code=422, detail="Title is required")

    if not description:
        raise HTTPException(status_code=422, detail="Description is required")

    if ticket.category not in CATEGORY_MAPPING:
        raise HTTPException(status_code=422, detail="Invalid ticket category")

    payload = {
        "subject": title,
        "description": description,
        "raised_by": str(ticket.requester_email),
        "ticket_type": CATEGORY_MAPPING[ticket.category],
        "status": "Open"
    }

    try:
        response = requests.post(
            f"{FRAPPE_URL}/api/resource/HD Ticket",
            headers=HEADERS,
            json=payload,
            timeout=15
        )

        if not response.ok:
            print("Frappe error:", response.status_code, response.text)
            raise HTTPException(
                status_code=502,
                detail="Frappe could not create the ticket"
            )

        created_ticket = response.json()["data"]

        return {
            "message": "Ticket created successfully",
            "ticket": {
                "id": created_ticket.get("name"),
                "title": created_ticket.get("subject"),
                "description": created_ticket.get("description"),
                "category": created_ticket.get("ticket_type"),
                "requester_email": created_ticket.get("raised_by"),
                "status": created_ticket.get("status")
            }
        }

    except requests.RequestException:
        raise HTTPException(
            status_code=502,
            detail="Could not connect to Frappe"
        )


@app.get("/api/tickets")
def get_tickets(
    status: str = None,
    category: str = None
):
    filters = []

    if status:
        allowed_statuses = [
            "Open", "In Progress", "Resolved", "Closed", "Replied"
        ]

        if status not in allowed_statuses:
            raise HTTPException(
                status_code=422,
                detail="Invalid ticket status"
            )

        filters.append(["status", "=", status])

    if category:
        if category not in CATEGORY_MAPPING:
            raise HTTPException(
                status_code=422,
                detail="Invalid ticket category"
            )

        filters.append([
            "ticket_type",
            "=",
            CATEGORY_MAPPING[category]
        ])

    try:
        response = requests.get(
            f"{FRAPPE_URL}/api/resource/HD Ticket",
            headers=HEADERS,
            params={
                "fields": '["name","subject","description","raised_by","ticket_type","status","creation"]',
                "filters": __import__("json").dumps(filters),
                "order_by": "creation desc",
                "limit_page_length": 100
            },
            timeout=15
        )

        if not response.ok:
            print("Frappe error:", response.status_code, response.text)
            raise HTTPException(
                status_code=502,
                detail="Could not fetch tickets from Frappe"
            )

        tickets = response.json()["data"]

        return {
            "total": len(tickets),
            "tickets": [
                {
                    "id": ticket.get("name"),
                    "title": ticket.get("subject"),
                    "description": ticket.get("description"),
                    "requester_email": ticket.get("raised_by"),
                    "category": ticket.get("ticket_type"),
                    "status": ticket.get("status"),
                    "created_at": ticket.get("creation")
                }
                for ticket in tickets
            ]
        }

    except requests.RequestException:
        raise HTTPException(
            status_code=502,
            detail="Could not connect to Frappe"
        )


@app.get("/api/tickets/{ticket_id}")
def get_ticket_details(ticket_id: str):

    try:
        response = requests.get(
            f"{FRAPPE_URL}/api/resource/HD Ticket/{ticket_id}",
            headers=HEADERS,
            timeout=15
        )

        if response.status_code == 404:
            raise HTTPException(
                status_code=404,
                detail="Ticket not found"
            )

        if not response.ok:
            raise HTTPException(
                status_code=502,
                detail="Could not fetch ticket details"
            )

        ticket = response.json()["data"]

        return {
            "id": ticket.get("name"),
            "title": ticket.get("subject"),
            "description": ticket.get("description"),
            "requester_email": ticket.get("raised_by"),
            "category": ticket.get("ticket_type"),
            "status": ticket.get("status"),
            "resolution_details": ticket.get("resolution_details"),
            "created_at": ticket.get("creation"),
            "modified_at": ticket.get("modified")
        }

    except requests.RequestException:
        raise HTTPException(
            status_code=502,
            detail="Could not connect to Frappe"
        )


@app.get("/api/tickets/{ticket_id}/history")
def get_ticket_history(ticket_id: str):

    try:
        # Check whether ticket exists
        ticket_response = requests.get(
            f"{FRAPPE_URL}/api/resource/HD Ticket/{ticket_id}",
            headers=HEADERS,
            timeout=15
        )

        if ticket_response.status_code == 404:
            raise HTTPException(
                status_code=404,
                detail="Ticket not found"
            )

        if not ticket_response.ok:
            raise HTTPException(
                status_code=502,
                detail="Could not fetch ticket details"
            )

        ticket_data = ticket_response.json()["data"]

        # Fetch Frappe version records
        response = requests.get(
            f"{FRAPPE_URL}/api/resource/Version",
            headers=HEADERS,
            params={
                "fields": '["name","data","creation","owner"]',
                "filters": json.dumps([
                    ["ref_doctype", "=", "HD Ticket"],
                    ["docname", "=", ticket_id]
                ]),
                "order_by": "creation asc",
                "limit_page_length": 100
            },
            timeout=15
        )

        if not response.ok:
            raise HTTPException(
                status_code=502,
                detail="Could not fetch ticket history"
            )

        versions = response.json()["data"]
        history = []

        for version in versions:
            version_data = json.loads(
                version.get("data") or "{}"
            )

            changes = version_data.get("changed", [])

            status_change = None
            resolution_note = None

            for change in changes:
                if change[0] == "status":
                    status_change = change

                elif change[0] == "resolution_details":
                    resolution_note = change[2]

            if status_change:

                # Use saved ticket resolution note as fallback
                if (
                    status_change[2] == "Resolved"
                    and resolution_note is None
                ):
                    resolution_note = ticket_data.get(
                        "resolution_details"
                    )

                history.append({
                    "from_status": status_change[1],
                    "to_status": status_change[2],
                    "changed_at": version.get("creation"),
                    "changed_by": version.get("owner"),
                    "resolution_note": resolution_note
                })

        return {
            "ticket_id": ticket_id,
            "total": len(history),
            "history": history
        }

    except requests.RequestException:
        raise HTTPException(
            status_code=502,
            detail="Frappe server connection failed"
        )


@app.patch("/api/tickets/{ticket_id}/status")
def update_ticket_status(
    ticket_id: str,
    status: str,
    resolution_note: str | None = None
):
    allowed_transitions = {
        "Open": ["In Progress"],
        "In Progress": ["Resolved"],
        "Resolved": []
    }

    # Resolution note validation
    if status == "Resolved":
        if not resolution_note or not resolution_note.strip():
            raise HTTPException(
                status_code=422,
                detail="Resolution note is required to resolve a ticket"
            )

    try:
        # Fetch existing ticket
        get_response = requests.get(
            f"{FRAPPE_URL}/api/resource/HD Ticket/{ticket_id}",
            headers=HEADERS,
            timeout=15
        )

        if get_response.status_code == 404:
            raise HTTPException(
                status_code=404,
                detail="Ticket not found"
            )

        if not get_response.ok:
            raise HTTPException(
                status_code=502,
                detail="Could not fetch ticket details"
            )

        current_ticket = get_response.json()["data"]
        current_status = current_ticket.get("status")

        # Validate status transition
        allowed_next_statuses = allowed_transitions.get(
            current_status, []
        )

        if status not in allowed_next_statuses:
            raise HTTPException(
                status_code=422,
                detail=f"Invalid status transition: {current_status} to {status}"
            )

        # Prepare update data
        update_data = {
            "status": status,

        }

        if status == "Resolved":
            update_data["resolution_details"] = resolution_note.strip()

        # Update ticket in Frappe
        response = requests.put(
            f"{FRAPPE_URL}/api/resource/HD Ticket/{ticket_id}",
            headers=HEADERS,
            json=update_data,
            timeout=15
        )

        if response.status_code == 404:
            raise HTTPException(
                status_code=404,
                detail="Ticket not found"
            )

        if not response.ok:
            raise HTTPException(
                status_code=502,
                detail="Could not update ticket status"
            )

        ticket = response.json()["data"]

        return {
            "message": "Ticket status updated successfully",
            "id": ticket.get("name"),
            "status": ticket.get("status"),
            "resolution_note": ticket.get("resolution_details")
        }

    except requests.RequestException:
        raise HTTPException(
            status_code=502,
            detail="Frappe server connection failed"
        )
