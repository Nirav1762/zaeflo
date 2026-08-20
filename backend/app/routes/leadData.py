from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, func, update, delete, insert
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.models.leads import Leads, UpdateLead, AddLead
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
    recentLeadsStatement = (select(Leads).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == 1).order_by(func.greatest(Leads.repeated_on,Leads.created_at).desc(),Leads.lead_id.desc()).limit(50))
    totalLeadsCountStatement = select(func.count(Leads.lead_id)).where(Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == 1)
    
    recentLeads = db.scalars(recentLeadsStatement).all()
    totalLeadsCount = db.scalar(totalLeadsCountStatement)
    
    for index, lead in enumerate(recentLeads):
        setattr(lead, "lead_number", totalLeadsCount - index)
    
    return recentLeads

@router.patch("/update/{lead_id}")
def updateLead(lead: UpdateLead, lead_id: int, db: Session = Depends(fetchDatabase)):
    try:
        db.execute(
            update(Leads)
            .where(Leads.lead_id == lead_id)
            .values(**lead.model_dump(exclude_unset=True))
        )

        db.commit()

    except IntegrityError as error:
        db.rollback()

        constraint = getattr(error.orig.diag, "constraint_name", None)

        if constraint == "unique_name_and_email":
            raise HTTPException(status_code=409, detail="duplicate_email")

        if constraint == "unique_name_and_phone":
            raise HTTPException(status_code=409, detail="duplicate_phone")

        if constraint == "unique_name_and_email_and_phone":
            raise HTTPException(status_code=409, detail="duplicate_email_and_phone")

        raise HTTPException(status_code=409, detail="duplicate_lead")

@router.delete("/delete/{lead_id}")
def deleteLead(lead_id: int, db: Session = Depends(fetchDatabase)):
    db.execute(delete(Deals).where(Deals.lead_id == lead_id))
    db.execute(delete(Leads).where(Leads.lead_id == lead_id))
    db.commit()
    

    
@router.get("/find")
def findLead(first_name: str, lead_id: int | None = None, email: str | None = None, phone: str | None = None, db: Session = Depends(fetchDatabase)):
    if(lead_id is not None):
        lead = db.scalar(select(Leads).where(Leads.lead_id == lead_id))
    else:
        if(email and phone):
            lead = db.scalar(select(Leads).where(func.lower(Leads.first_name) == func.lower(first_name), func.lower(Leads.email) == func.lower(email), Leads.phone == phone))
        elif(not email and phone):
            lead = db.scalar(select(Leads).where(func.lower(Leads.first_name) == func.lower(first_name), Leads.phone == phone))
        elif(email and not phone):
            lead = db.scalar(select(Leads).where(func.lower(Leads.first_name) == func.lower(first_name), func.lower(Leads.email) == func.lower(email)))
            
    return lead

@router.post("/add")
def addLead(lead: AddLead, db: Session = Depends(fetchDatabase)):
    try:
        db.execute(insert(Leads).values(**lead.model_dump()))
        db.commit()
    except IntegrityError as error:
        db.rollback()
        constraint = getattr(error.orig.diag, "constraint_name", None)
        if constraint == "unique_name_and_email":
            raise HTTPException(
                status_code=409,
                detail="duplicate_email"
            )

        if constraint == "unique_name_and_phone":
            raise HTTPException(
                status_code=409,
                detail="duplicate_phone"
            )
        
        if constraint == "unique_name_and_email_and_phone":
            raise HTTPException(
                status_code=409,
                detail="duplicate_email_and_phone"
            )

        raise HTTPException(
            status_code=409,
            detail="duplicate_lead"
        )