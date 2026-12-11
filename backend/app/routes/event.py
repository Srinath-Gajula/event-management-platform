
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.event import Event
from app.models.organization import Organization
# from app.schemas.event import EventCreate, EventResponse, EventUpdate
from app.schemas.event import (
    EventCreate,
    EventResponse,
    EventUpdate,
    EventStatusUpdate
)
from app.utils.dependencies import get_current_organization, get_db

from app.schemas.landing_page import LandingPageUpdate

from app.schemas.registration_form import RegistrationFormUpdate

router = APIRouter(prefix="/events", tags=["Events"])


@router.post("/", response_model=EventResponse, status_code=201)
def create_event(
    event: EventCreate,
    db: Session = Depends(get_db),
    current_organization: Organization = Depends(get_current_organization)
):
    new_event = Event(
        organization_id=current_organization.id,
        title=event.title,
        description=event.description,
        venue=event.venue,
        start_date=event.start_date,
        end_date=event.end_date,
        status="draft"
    )

    db.add(new_event)
    db.commit()
    db.refresh(new_event)

    return new_event


@router.get("/", response_model=list[EventResponse])
def get_my_events(
    db: Session = Depends(get_db),
    current_organization: Organization = Depends(get_current_organization)
):
    events = db.query(Event).filter(
        Event.organization_id == current_organization.id
    ).all()

    return events



@router.get("/{event_id}", response_model=EventResponse)
def get_event(
    event_id: int,
    db: Session = Depends(get_db),
    current_organization: Organization = Depends(get_current_organization)
):
    event = db.query(Event).filter(
        Event.id == event_id,
        Event.organization_id == current_organization.id
    ).first()

    if event is None:
        from fastapi import HTTPException
        raise HTTPException(
            status_code=404,
            detail="Event not found"
        )

    return event



@router.put("/{event_id}", response_model=EventResponse)
def update_event(
    event_id: int,
    event_data: EventUpdate,
    db: Session = Depends(get_db),
    current_organization: Organization = Depends(get_current_organization)
):
    event = db.query(Event).filter(
        Event.id == event_id,
        Event.organization_id == current_organization.id
    ).first()

    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")

    update_data = event_data.model_dump(exclude_unset=True)

    for key, value in update_data.items():
        setattr(event, key, value)

    db.commit()
    db.refresh(event)

    return event



@router.delete("/{event_id}")
def delete_event(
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

    db.delete(event)
    db.commit()

    return {"message": "Event deleted successfully"}



@router.patch("/{event_id}/status", response_model=EventResponse)
def update_event_status(
    event_id: int,
    status_data: EventStatusUpdate,
    db: Session = Depends(get_db),
    current_organization: Organization = Depends(get_current_organization)
):
    event = db.query(Event).filter(
        Event.id == event_id,
        Event.organization_id == current_organization.id
    ).first()

    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")

    event.status = status_data.status

    db.commit()
    db.refresh(event)

    return event

@router.get("/public/{event_id}", response_model=EventResponse)
def get_public_event(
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

    return event


@router.put("/{event_id}/landing-page")
def update_landing_page(
    event_id: int,
    landing_page: LandingPageUpdate,
    db: Session = Depends(get_db),
    current_organization: Organization = Depends(get_current_organization)
):
    event = db.query(Event).filter(
        Event.id == event_id,
        Event.organization_id == current_organization.id
    ).first()

    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")

    event.landing_page = landing_page.model_dump()

    db.commit()
    db.refresh(event)

    return {
        "message": "Landing page updated successfully",
        "landing_page": event.landing_page
    }


@router.get("/{event_id}/landing-page")
def get_landing_page(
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

    return {
        "event_id": event.id,
        "landing_page": event.landing_page
    }


@router.put("/{event_id}/registration-form")
def update_registration_form(
    event_id: int,
    form_data: RegistrationFormUpdate,
    db: Session = Depends(get_db),
    current_organization: Organization = Depends(get_current_organization)
):
    event = db.query(Event).filter(
        Event.id == event_id,
        Event.organization_id == current_organization.id
    ).first()

    if event is None:
        raise HTTPException(status_code=404, detail="Event not found")

    event.registration_form = form_data.model_dump()

    db.commit()
    db.refresh(event)

    return {
        "message": "Registration form saved successfully",
        "registration_form": event.registration_form
    }


@router.get("/{event_id}/registration-form")
def get_registration_form(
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

    return {
        "event_id": event.id,
        "registration_form": event.registration_form
    }
