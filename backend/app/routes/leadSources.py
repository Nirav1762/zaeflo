from fastapi import APIRouter, Depends
from app.database.connection import sessionLocal
from sqlalchemy.orm import Session
from sqlalchemy import select

from app.models.leadSources import LeadSources

router = APIRouter(prefix="/api/lead-sources", tags=["Lead Sources"])

def fetchDatabase():
    try:
        db = sessionLocal()
        yield db
    finally:
        db.close()
        
        
@router.get("/")
def getLeadSources(db: Session = Depends(fetchDatabase)):
    statement = select(LeadSources)
    leadSources = db.scalars(statement).all()
    return leadSources