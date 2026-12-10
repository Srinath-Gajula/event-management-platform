from app.database import Base, engine
from app.models import Organization, Event, TicketCategory, Registration

Base.metadata.create_all(bind=engine)

print("Database tables created successfully!")

