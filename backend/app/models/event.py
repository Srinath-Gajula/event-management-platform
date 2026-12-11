
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func

from app.database import Base


class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)

    organization_id = Column(
        Integer,
        ForeignKey("organizations.id"),
        nullable=False
    )

    title = Column(String(200), nullable=False)

    description = Column(Text, nullable=True)

    venue = Column(String(255), nullable=True)

    start_date = Column(DateTime, nullable=False)

    end_date = Column(DateTime, nullable=False)

    status = Column(
        String(20),
        nullable=False,
        default="draft"
    )

    landing_page = Column(JSON, nullable=True)
    registration_form = Column(JSON, nullable=True)

    created_at = Column(
        DateTime(timezone=True),
        server_default=func.now()
    )
