from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func

from app.database import Base


class Registration(Base):
    __tablename__ = "registrations"

    id = Column(Integer, primary_key=True, index=True)

    registration_code = Column(String(50), unique=True, nullable=False, index=True)

    event_id = Column(
        Integer,
        ForeignKey("events.id"),
        nullable=False
    )

    ticket_category_id = Column(
        Integer,
        ForeignKey("ticket_categories.id"),
        nullable=False
    )

    name = Column(String(150), nullable=False)

    email = Column(String(255), nullable=False)

    phone = Column(String(20), nullable=False)

    form_data = Column(JSON, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )