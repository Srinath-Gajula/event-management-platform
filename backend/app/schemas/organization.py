from pydantic import BaseModel, EmailStr, Field


class OrganizationCreate(BaseModel):
    name: str = Field(min_length=2, max_length=150)
    email: EmailStr
    phone: str = Field(min_length=10, max_length=20)
    password: str = Field(min_length=8, max_length=72)


class OrganizationResponse(BaseModel):
    id: int
    name: str
    email: EmailStr
    phone: str

    model_config = {
        "from_attributes": True
    }


class OrganizationLogin(BaseModel):
    email: EmailStr
    password: str

