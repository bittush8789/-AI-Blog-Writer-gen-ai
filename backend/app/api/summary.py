from fastapi import APIRouter, Depends
from backend.app.schemas.rewrite import SummaryRequest, SummaryResponse
from backend.app.services.ai_service import ai_service
from backend.app.services.auth import get_current_user

router = APIRouter(prefix="/summary", tags=["AI Summarizer"])

@router.post("/", response_model=SummaryResponse)
def generate_blog_summaries(request: SummaryRequest, current_user=Depends(get_current_user)):
    summaries = ai_service.generate_summaries(content=request.content)
    return summaries
