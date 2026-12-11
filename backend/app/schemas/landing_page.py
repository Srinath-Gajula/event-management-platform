
from pydantic import BaseModel, Field
from typing import Optional


class LandingPageSection(BaseModel):
    title: str = Field(min_length=1, max_length=150)
    content: str = ""
    visible: bool = True


class LandingPageUpdate(BaseModel):
    heading: Optional[str] = Field(default=None, max_length=200)
    subtitle: Optional[str] = Field(default=None, max_length=500)
    highlights: list[str] = []
    sections: list[LandingPageSection] = []
    primary_color: str = "#2563eb"
    background_color: str = "#ffffff"
    font: str = "Arial"
