from fastapi import APIRouter, Depends
from backend.app.schemas.seo import SEOAnalysisRequest, SEOAnalysisResponse
from backend.app.services.seo_service import seo_service
from backend.app.services.auth import get_current_user

router = APIRouter(prefix="/seo", tags=["SEO Analyzer"])

@router.post("/analyze", response_model=SEOAnalysisResponse)
def analyze_content(request: SEOAnalysisRequest, current_user=Depends(get_current_user)):
    result = seo_service.analyze_seo(
        content=request.content,
        primary_keyword=request.primary_keyword,
        secondary_keywords=request.secondary_keywords
    )
    return result
