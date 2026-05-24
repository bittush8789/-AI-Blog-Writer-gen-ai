from fastapi import APIRouter, Depends
from backend.app.schemas.rewrite import RewriteRequest, RewriteResponse
from backend.app.services.ai_service import ai_service
from backend.app.services.auth import get_current_user

router = APIRouter(prefix="/rewrite", tags=["Content Rewriter"])

@router.post("/", response_model=RewriteResponse)
def rewrite_blog_content(request: RewriteRequest, current_user=Depends(get_current_user)):
    rewritten = ai_service.rewrite_content(
        content=request.content,
        tone=request.tone
    )
    return {"rewritten_content": rewritten}
