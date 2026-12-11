from pydantic import BaseModel, EmailStr, Field


class RegistrationCreate(BaseModel):
    ticket_category_id: int
    name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    phone: str = Field(min_length=10, max_length=20)
    form_data: dict | None = None


class RegistrationResponse(BaseModel):
    id: int
    registration_code: str
    event_id: int
    ticket_category_id: int
    name: str
    email: EmailStr
    phone: str
    form_data: dict | None = None

    model_config = {
        "from_attributes": True
    }