
from datetime import datetime
from decimal import Decimal

from pydantic import BaseModel, Field, model_validator


class TicketCategoryCreate(BaseModel):
    name: str = Field(min_length=2, max_length=100)
    description: str | None = None
    price: Decimal = Field(ge=0, max_digits=10, decimal_places=2)
    capacity: int = Field(gt=0)
    sales_start: datetime | None = None
    sales_end: datetime | None = None

    @model_validator(mode="after")
    def validate_sales_dates(self):
        if (
            self.sales_start is not None
            and self.sales_end is not None
            and self.sales_end <= self.sales_start
        ):
            raise ValueError("Sales end date must be after sales start date")

        return self


class TicketCategoryResponse(BaseModel):
    id: int
    event_id: int
    name: str
    description: str | None
    price: Decimal
    capacity: int
    sold_count: int
    sales_start: datetime | None
    sales_end: datetime | None

    model_config = {
        "from_attributes": True
    }
