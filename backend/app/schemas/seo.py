from pydantic import BaseModel, Field
from typing import List, Dict

class SEOAnalysisRequest(BaseModel):
    content: str
    primary_keyword: str
    secondary_keywords: List[str] = Field(default=[])

class SEOAnalysisResponse(BaseModel):
    seo_score: int
    keyword_density: float # percentage e.g., 1.5 for 1.5%
    keyword_count: int
    readability_score: float # Flesch reading ease
    readability_label: str
    headings_count: Dict[str, int] # e.g. {"h1": 1, "h2": 3, "h3": 4}
    suggestions: List[str]
    internal_linking_suggestions: List[str]
