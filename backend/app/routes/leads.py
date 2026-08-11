from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models.leads import Leads
from app.models.workspaces import Workspaces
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
    statement = select(Leads).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == 1).order_by(Leads.created_at.desc()).limit(50)
    countStatement = select(func.count(Leads.lead_id)).where(Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == 1)
    
    leadCount = db.scalar(countStatement)
    leadData = db.scalars(statement).all()
    
    for index, lead in enumerate(leadData):
        setattr(lead, "lead_number", leadCount - index)
    
    return leadData