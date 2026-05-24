from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime

class KeywordBase(BaseModel):
    primary_keyword: str
    secondary_keywords: Optional[str] = None # Comma-separated in SQLite

class KeywordCreate(KeywordBase):
    pass

class KeywordOut(KeywordBase):
    id: int
    blog_id: int

    class Config:
        from_attributes = True

class BlogCreate(BaseModel):
    topic: str = Field(..., min_length=3, max_length=200)
    primary_keyword: str = Field(..., min_length=2, max_length=100)
    secondary_keywords: List[str] = Field(default=[])
    tone: str = Field("Professional")
    length: str = Field("Medium") # Short, Medium, Long

class BlogUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    markdown_content: Optional[str] = None
    seo_score: Optional[int] = None

class BlogOut(BaseModel):
    id: int
    user_id: int
    title: str
    content: str
    markdown_content: str
    seo_score: int
    created_at: datetime
    keywords: Optional[KeywordOut] = None

    class Config:
        from_attributes = True
