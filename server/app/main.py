from fastapi import FastAPI, Depends
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text
from sqlalchemy.orm import Session

from app.api.auth import router as auth_router
from app.api.users import router as users_router
from app.api.workspaces import router as workspaces_router
from app.api.inventory import router as inventory_router
from app.api.departments import router as departments_router
from app.api.members import router as members_router
from app.db.database import get_db
from app.core.config import settings


app = FastAPI(
    title="RWTS Inventory API",
    description="Backend API for RWTS Inventory SaaS",
    version="1.0.0",
)

allowed_origins = [
    origin.strip()
    for origin in settings.FRONTEND_URL.split(",")
    if origin.strip()
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://.*\.vercel\.app",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth_router)
app.include_router(users_router)
app.include_router(workspaces_router)
app.include_router(inventory_router)
app.include_router(departments_router)
app.include_router(members_router)


@app.get("/")
def home():
    return {"message": "Welcome to RWTS Inventory API", "status": "running"}


@app.get("/health")
def health_check():
    return {"status": "healthy", "application": "RWTS Inventory SaaS"}


@app.get("/health/database")
def database_health(db: Session = Depends(get_db)):
    result = db.execute(text("SELECT current_database()"))
    return {"status": "connected", "database": result.scalar()}
