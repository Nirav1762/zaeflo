from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.leads import Leads
from app.database.connection import sessionLocal

router = APIRouter(prefix="/api/leads", tags=["Leads"])

def fetchDatabase():
    try:
        db = sessionLocal()
        yield db
    finally:
        db.close()

@router.get("/")
def getLeads(db: Session = Depends(fetchDatabase)):
    statement = select(Leads).order_by(Leads.lead_id.asc())
    leadData = db.scalars(statement).all()
    return leadData