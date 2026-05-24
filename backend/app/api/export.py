from fastapi import APIRouter, Depends, HTTPException, status, Response
from sqlalchemy.orm import Session
from backend.app.database.connection import get_db
from backend.app.database.models import Blog, User
from backend.app.services.auth import get_current_user
from backend.app.services.export_service import export_service

router = APIRouter(prefix="/export", tags=["Export Center"])

@router.get("/markdown/{blog_id}")
def export_blog_as_markdown(blog_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    blog = db.query(Blog).filter(Blog.id == blog_id, Blog.user_id == current_user.id).first()
    if not blog:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="The requested blog post was not found."
        )
        
    markdown_bytes = export_service.export_markdown(blog.title, blog.markdown_content)
    
    # Generate clean, URL-safe and OS-safe filename
    safe_title = "".join(c for c in blog.title if c.isalnum() or c in (" ", "_", "-")).strip().replace(" ", "_")
    
    return Response(
        content=markdown_bytes,
        media_type="text/markdown",
        headers={
            "Content-Disposition": f"attachment; filename={safe_title or 'blog'}.md",
            "Access-Control-Expose-Headers": "Content-Disposition"
        }
    )

@router.get("/html/{blog_id}")
def export_blog_as_html(blog_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    blog = db.query(Blog).filter(Blog.id == blog_id, Blog.user_id == current_user.id).first()
    if not blog:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="The requested blog post was not found."
        )
        
    html_bytes = export_service.export_html(blog.title, blog.markdown_content)
    
    safe_title = "".join(c for c in blog.title if c.isalnum() or c in (" ", "_", "-")).strip().replace(" ", "_")
    
    return Response(
        content=html_bytes,
        media_type="text/html",
        headers={
            "Content-Disposition": f"attachment; filename={safe_title or 'blog'}.html",
            "Access-Control-Expose-Headers": "Content-Disposition"
        }
    )

@router.get("/pdf/{blog_id}")
def export_blog_as_pdf(blog_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    blog = db.query(Blog).filter(Blog.id == blog_id, Blog.user_id == current_user.id).first()
    if not blog:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="The requested blog post was not found."
        )
        
    pdf_bytes = export_service.export_pdf(blog.title, blog.markdown_content)
    
    safe_title = "".join(c for c in blog.title if c.isalnum() or c in (" ", "_", "-")).strip().replace(" ", "_")
    
    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f"attachment; filename={safe_title or 'blog'}.pdf",
            "Access-Control-Expose-Headers": "Content-Disposition"
        }
    )
