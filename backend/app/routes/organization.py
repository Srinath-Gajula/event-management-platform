from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import SessionLocal
from app.models.organization import Organization
from app.schemas.organization import OrganizationCreate, OrganizationResponse
from app.utils.security import hash_password

from fastapi.security import OAuth2PasswordRequestForm
from app.schemas.organization import OrganizationLogin
from app.utils.security import verify_password
from app.utils.jwt import create_access_token

from app.utils.dependencies import get_current_organization

router = APIRouter(prefix="/organizations", tags=["Organizations"])


# Get database session
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# Organization signup
@router.post("/signup", response_model=OrganizationResponse, status_code=201)
def signup(
    organization: OrganizationCreate,
    db: Session = Depends(get_db)
):
    # Check whether email already exists
    existing_organization = db.query(Organization).filter(
        Organization.email == organization.email
    ).first()

    if existing_organization:
        raise HTTPException(
            status_code=409,
            detail="Email already registered"
        )

    # Hash password
    hashed_password = hash_password(organization.password)

    # Create organization
    new_organization = Organization(
        name=organization.name,
        email=organization.email,
        phone=organization.phone,
        password=hashed_password
    )

    # Save to database
    db.add(new_organization)
    db.commit()
    db.refresh(new_organization)

    return new_organization



@router.post("/login")
def login(
    organization: OrganizationLogin,
    db: Session = Depends(get_db)
):
    # Find organization using email
    existing_organization = db.query(Organization).filter(
        Organization.email == organization.email
    ).first()

    # Check whether organization exists
    if not existing_organization:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    # Verify password
    password_correct = verify_password(
        organization.password,
        existing_organization.password
    )

    if not password_correct:
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    # Generate JWT token
    access_token = create_access_token({
        "sub": str(existing_organization.id)
    })

    return {
        "access_token": access_token,
        "token_type": "bearer"
    }


@router.get("/me", response_model=OrganizationResponse)
def get_my_organization(
    current_organization: Organization = Depends(get_current_organization)
):
    return current_organization

