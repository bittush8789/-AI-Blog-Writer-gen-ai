from pydantic import BaseModel

class RewriteRequest(BaseModel):
    content: str
    tone: str # Professional, Casual, Technical, Humanized, SEO Optimized

class RewriteResponse(BaseModel):
    rewritten_content: str

class SummaryRequest(BaseModel):
    content: str

class SummaryResponse(BaseModel):
    tldr: str
    meta_description: str
    social_media_summary: str
    short_summary: str
