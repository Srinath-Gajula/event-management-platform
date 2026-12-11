import uuid

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from app.models.event import Event
from app.models.ticket_category import TicketCategory
from app.models.registration import Registration
from app.schemas.registration import RegistrationCreate, RegistrationResponse
from app.utils.dependencies import get_db
from app.models.organization import Organization
from app.utils.dependencies import get_current_organization

import csv
from io import StringIO
from fastapi.responses import StreamingResponse
import json

router = APIRouter(
    prefix="/events/{event_id}/registrations",
    tags=["Registrations"]
)


@router.post("/", response_model=RegistrationResponse, status_code=201)
def register_participant(
    event_id: int,
    registration_data: RegistrationCreate,
    db: Session = Depends(get_db)
):
    event = db.query(Event).filter(
        Event.id == event_id,
        Event.status == "published"
    ).first()

    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Published event not found"
        )

    ticket = db.query(TicketCategory).filter(
        TicketCategory.id == registration_data.ticket_category_id,
        TicketCategory.event_id == event_id
    ).first()

    if ticket is None:
        raise HTTPException(
            status_code=404,
            detail="Ticket category not found"
        )

    if ticket.sold_count >= ticket.capacity:
        raise HTTPException(
            status_code=400,
            detail="Tickets are sold out"
        )

    registration_code = "REG-" + uuid.uuid4().hex[:10].upper()

    new_registration = Registration(
        registration_code=registration_code,
        event_id=event_id,
        ticket_category_id=ticket.id,
        name=registration_data.name,
        email=registration_data.email,
        phone=registration_data.phone,
        form_data=registration_data.form_data
    )

    ticket.sold_count += 1

    db.add(new_registration)
    db.commit()
    db.refresh(new_registration)

    return new_registration


@router.get("/", response_model=list[RegistrationResponse])

def get_event_registrations(
    event_id: int,
    search: str | None = Query(default=None),
    db: Session = Depends(get_db),
    current_organization: Organization = Depends(get_current_organization)
):
    event = db.query(Event).filter(
        Event.id == event_id,
        Event.organization_id == current_organization.id
    ).first()

    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    query = db.query(Registration).filter(
    Registration.event_id == event_id
    )

    if search:
        query = query.filter(
            (Registration.name.ilike(f"%{search}%")) |
            (Registration.email.ilike(f"%{search}%"))
        )

    registrations = query.all()


    return registrations


@router.get("/export/csv")
def export_registrations_csv(
    event_id: int,
    db: Session = Depends(get_db),
    current_organization: Organization = Depends(get_current_organization)
):
    event = db.query(Event).filter(
        Event.id == event_id,
        Event.organization_id == current_organization.id
    ).first()

    if event is None:
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    registrations = db.query(Registration).filter(
        Registration.event_id == event_id
    ).all()

    output = StringIO()
    writer = csv.writer(output)

    writer.writerow([
        "Registration ID",
        "Registration Code",
        "Name",
        "Email",
        "Phone",
        "Ticket Category ID",
        "Registration Date",
        "Custom Responses"
    ])



    for registration in registrations:
        writer.writerow([
            registration.id,
            registration.registration_code,
            registration.name,
            registration.email,
            registration.phone,
            registration.ticket_category_id,
            registration.created_at,
            json.dumps(registration.form_data or {})
        ])

    output.seek(0)

    return StreamingResponse(
        iter([output.getvalue()]),
        media_type="text/csv",
        headers={
            "Content-Disposition": "attachment; filename=participants.csv"
        }
    )