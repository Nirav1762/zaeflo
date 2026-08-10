from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.connection import sessionLocal
from app.models.leadStatuses import LeadStatus


router = APIRouter(prefix="/api/lead-statuses")

def fetchDatabase():
    try:
        db = sessionLocal()
        yield db
    finally:
        db.close()

@router.get("/")
def getLeadStatus(db: Session = Depends(fetchDatabase)):
    statement = select(LeadStatus)
    leadStatuses = db.scalars(statement).all()
    return leadStatuses