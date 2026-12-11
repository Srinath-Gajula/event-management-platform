from typing import Literal
from pydantic import BaseModel, Field, model_validator


class RegistrationField(BaseModel):
    key: str = Field(min_length=1, max_length=100)
    label: str = Field(min_length=1, max_length=150)

    field_type: Literal[
        "short_text",
        "long_text",
        "email",
        "phone",
        "number",
        "dropdown",
        "radio",
        "checkbox",
        "date"
    ]

    required: bool = False
    options: list[str] = Field(default_factory=list)

    @model_validator(mode="after")
    def validate_options(self):
        if self.field_type in ["dropdown", "radio", "checkbox"]:
            if not self.options:
                raise ValueError("Options are required for this field type")

        return self


class RegistrationFormUpdate(BaseModel):
    fields: list[RegistrationField] = Field(default_factory=list)