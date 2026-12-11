
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.models.event import Event
from app.models.ticket_category import TicketCategory
from app.models.organization import Organization
from app.schemas.ticket_category import (
    TicketCategoryCreate,
    TicketCategoryResponse
)
from app.utils.dependencies import get_current_organization, get_db

router = APIRouter(
    prefix="/events/{event_id}/tickets",
    tags=["Ticket Categories"]
)


@router.post("/", response_model=TicketCategoryResponse, status_code=201)
def create_ticket_category(
    event_id: int,
    ticket_data: TicketCategoryCreate,
    db: Session = Depends(get_db),
    current_organization: Organization = Depends(get_current_organization)
):
    event = db.query(Event).filter(
        Event.id == event_id,
        Event.organization_id == current_organization.id
    ).first()

    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")

    new_ticket = TicketCategory(
        event_id=event.id,
        name=ticket_data.name,
        description=ticket_data.description,
        price=ticket_data.price,
        capacity=ticket_data.capacity,
        sales_start=ticket_data.sales_start,
        sales_end=ticket_data.sales_end,
        sold_count=0
    )

    db.add(new_ticket)
    db.commit()
    db.refresh(new_ticket)

    return new_ticket


@router.get("/", response_model=list[TicketCategoryResponse])
def get_ticket_categories(
    event_id: int,
    db: Session = Depends(get_db),
    current_organization: Organization = Depends(get_current_organization)
):
    event = db.query(Event).filter(
        Event.id == event_id,
        Event.organization_id == current_organization.id
    ).first()

    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")

    tickets = db.query(TicketCategory).filter(
        TicketCategory.event_id == event_id
    ).all()

    return tickets

@router.get("/public", response_model=list[TicketCategoryResponse])
def get_public_ticket_categories(
    event_id: int,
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

    tickets = db.query(TicketCategory).filter(
        TicketCategory.event_id == event_id
    ).all()

    return tickets
