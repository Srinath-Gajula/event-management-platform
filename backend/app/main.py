from fastapi import FastAPI
from app.routes.organization import router as organization_router

app = FastAPI(title = "Event Management Platform")

app.include_router(organization_router)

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