
from datetime import datetime

from pydantic import BaseModel, Field, model_validator
from typing import Literal


class EventCreate(BaseModel):
    title: str = Field(min_length=3, max_length=200)
    description: str | None = None
    venue: str | None = None
    start_date: datetime
    end_date: datetime

    @model_validator(mode="after")
    def validate_dates(self):
        if self.end_date <= self.start_date:
            raise ValueError("End date must be after start date")

        return self


class EventResponse(BaseModel):
    id: int
    organization_id: int
    title: str
    description: str | None
    venue: str | None
    start_date: datetime
    end_date: datetime
    status: str
    landing_page: dict | None = None
    registration_form: dict | None = None

    model_config = {
        "from_attributes": True
    }



class EventUpdate(BaseModel):
    title: str | None = Field(default=None, min_length=3, max_length=200)
    description: str | None = None
    venue: str | None = None
    start_date: datetime | None = None
    end_date: datetime | None = None

    @model_validator(mode="after")
    def validate_dates(self):
        if (
            self.start_date is not None
            and self.end_date is not None
            and self.end_date <= self.start_date
        ):
            raise ValueError("End date must be after start date")

        return self


class EventStatusUpdate(BaseModel):
    status: Literal["draft", "published", "closed"]