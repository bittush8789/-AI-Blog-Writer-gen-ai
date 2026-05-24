from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.database.connection import engine, Base
from backend.app.api import auth, blogs, seo, rewrite, summary, export

# Proactively construct SQLite Database tables on application startup
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="AI Blog Writer REST APIs",
    description="FastAPI Backend endpoints for the AI SEO blog writing platform.",
    version="1.0.0"
)

# Set up CORS middleware to permit easy local client integrations
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Permits communication from any dev server (e.g. python -m http.server 3000)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount all API routers under the standard /api prefix path
app.include_router(auth.router, prefix="/api")
app.include_router(blogs.router, prefix="/api")
app.include_router(seo.router, prefix="/api")
app.include_router(rewrite.router, prefix="/api")
app.include_router(summary.router, prefix="/api")
app.include_router(export.router, prefix="/api")

@app.get("/")
def read_root():
    return {
        "status": "Online",
        "service": "AI Blog Writer FastAPI REST APIs",
        "documentation": "/docs"
    }
