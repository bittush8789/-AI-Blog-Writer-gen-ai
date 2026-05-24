from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from backend.app.database.connection import get_db
from backend.app.database.models import User, Blog, Keyword
from backend.app.schemas.blog import BlogCreate, BlogOut, BlogUpdate
from backend.app.services.auth import get_current_user
from backend.app.services.ai_service import ai_service
from backend.app.services.seo_service import seo_service

router = APIRouter(prefix="/blogs", tags=["Blogs"])

@router.post("/generate", response_model=BlogOut, status_code=status.HTTP_201_CREATED)
def generate_blog(blog_in: BlogCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # 1. Generate content using AI
    ai_result = ai_service.generate_blog(
        topic=blog_in.topic,
        primary_keyword=blog_in.primary_keyword,
        secondary_keywords=blog_in.secondary_keywords,
        tone=blog_in.tone,
        length=blog_in.length
    )
    
    title = ai_result["title"]
    markdown_content = ai_result["markdown_content"]
    # Clean text content by removing header anchors
    content = markdown_content.replace("# ", "").replace("## ", "").replace("### ", "")
    
    # 2. Analyze SEO parameters
    seo_result = seo_service.analyze_seo(
        content=markdown_content,
        primary_keyword=blog_in.primary_keyword,
        secondary_keywords=blog_in.secondary_keywords
    )
    
    # 3. Save into SQL DB
    new_blog = Blog(
        user_id=current_user.id,
        title=title,
        content=content,
        markdown_content=markdown_content,
        seo_score=seo_result["seo_score"]
    )
    db.add(new_blog)
    db.commit()
    db.refresh(new_blog)
    
    # 4. Save corresponding keywords
    sec_kw_str = ",".join(blog_in.secondary_keywords) if blog_in.secondary_keywords else None
    new_keywords = Keyword(
        blog_id=new_blog.id,
        primary_keyword=blog_in.primary_keyword,
        secondary_keywords=sec_kw_str
    )
    db.add(new_keywords)
    db.commit()
    db.refresh(new_blog)
    
    return new_blog

@router.get("/", response_model=List[BlogOut])
def get_user_blogs(db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    return db.query(Blog).filter(Blog.user_id == current_user.id).order_by(Blog.created_at.desc()).all()

@router.get("/{blog_id}", response_model=BlogOut)
def get_blog(blog_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    blog = db.query(Blog).filter(Blog.id == blog_id, Blog.user_id == current_user.id).first()
    if not blog:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="The requested blog post was not found."
        )
    return blog

@router.put("/{blog_id}", response_model=BlogOut)
def update_blog(blog_id: int, blog_in: BlogUpdate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    blog = db.query(Blog).filter(Blog.id == blog_id, Blog.user_id == current_user.id).first()
    if not blog:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="The requested blog post was not found."
        )
        
    update_data = blog_in.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(blog, key, value)
        
    # Recalculate SEO Score if content has been updated
    if blog_in.markdown_content and blog.keywords:
        sec_kws = blog.keywords.secondary_keywords.split(",") if blog.keywords.secondary_keywords else []
        seo_res = seo_service.analyze_seo(
            content=blog.markdown_content,
            primary_keyword=blog.keywords.primary_keyword,
            secondary_keywords=sec_kws
        )
        blog.seo_score = seo_res["seo_score"]
        
    db.commit()
    db.refresh(blog)
    return blog

@router.delete("/{blog_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_blog(blog_id: int, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    blog = db.query(Blog).filter(Blog.id == blog_id, Blog.user_id == current_user.id).first()
    if not blog:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="The requested blog post was not found."
        )
    db.delete(blog)
    db.commit()
    return
