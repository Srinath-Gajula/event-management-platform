from fastapi import FastAPI

from app.routes.organization import router as organization_router
from app.routes.event import router as event_router
from app.routes.ticket_category import router as ticket_router
from app.routes.registration import router as registration_router
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI(title = "Event Management Platform")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(organization_router)
app.include_router(event_router)
app.include_router(ticket_router)
app.include_router(registration_router)

@app.get("/")
def home():
    return{
        "message": "Event Management Platform API is running!"
    }

@app.get("/health")
def health_check():
    return{
        "status": "healthy"
    }