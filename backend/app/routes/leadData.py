from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, func, update, delete, or_, and_
from sqlalchemy.orm import Session

from app.models.leads import Leads, UpdateLead
from app.models.deals import Deals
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
    recentLeadsStatement = select(Leads).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == 1).order_by(func.coalesce(Leads.repeated_on, Leads.created_at).desc(),Leads.lead_id.desc()).limit(50)
    totalLeadsCountStatement = select(func.count(Leads.lead_id)).where(Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == 1)
    
    recentLeads = db.scalars(recentLeadsStatement).all()
    totalLeadsCount = db.scalar(totalLeadsCountStatement)
    
    for index, lead in enumerate(recentLeads):
        setattr(lead, "lead_number", totalLeadsCount - index)
    
    return recentLeads

@router.patch("/update/{lead_id}")
def updateLead(lead: UpdateLead, db: Session = Depends(fetchDatabase)):
    db.execute(update(Leads).where(Leads.lead_id == lead.lead_id).values(**lead.model_dump(exclude={"lead_id"},exclude_unset=True)))
    db.commit()

    return {"message": "Lead updated successfully"}

@router.delete("/delete/{lead_id}")
def deleteLead(lead_id: int, db: Session = Depends(fetchDatabase)):
    db.execute(delete(Deals).where(Deals.lead_id == lead_id))
    db.execute(delete(Leads).where(Leads.lead_id == lead_id))
    db.commit()
    
    
@router.get("/find")
def findLead(
    firstName: str,
    email: str | None = None,
    phone: str | None = None,
    db: Session = Depends(fetchDatabase)
):
    if email and phone:
        condition = and_(
            Leads.first_name == firstName,
            Leads.email == email,
            Leads.phone == phone,
        )

    elif email:
        condition = and_(
            Leads.first_name == firstName,
            Leads.email == email,
        )

    elif phone:
        condition = and_(
            Leads.first_name == firstName,
            Leads.phone == phone,
        )

    else:
        return None

    leadId = db.scalar(
        select(Leads.lead_id).where(condition)
    )

    return leadId
    
    
    
    
    
    