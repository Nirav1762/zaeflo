from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select, func, update, delete, insert
from sqlalchemy.orm import Session, aliased
from sqlalchemy.exc import IntegrityError

from app.models.leads import Leads, UpdateLead, AddLead, AddRevenue, bulkDeleteLeads
from app.models.deals import Deals
from app.models.workspaces import Workspaces
from app.models.countries import Countries
from app.database.connection import sessionLocal

from app.auth.auth import authenticateUser

router = APIRouter(prefix="/api/leads", tags=["Leads"])

def fetchDatabase():
    try:
        db = sessionLocal()
        yield db
    finally:
        db.close()

@router.get("/")
def getLeads(currentUser = Depends(authenticateUser) ,db: Session = Depends(fetchDatabase)):
    workspaceId = currentUser["workspace_id"]
    recentLeadsStatement = (select(Leads).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == workspaceId).order_by(func.greatest(Leads.repeated_on,Leads.created_at).desc(),Leads.lead_id.desc()).limit(50))
    totalLeadsCountStatement = select(func.count(Leads.lead_id)).where(Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == workspaceId)
    
    recentLeads = db.scalars(recentLeadsStatement).all()
    totalLeadsCount = db.scalar(totalLeadsCountStatement)
    
    for index, lead in enumerate(recentLeads):
        setattr(lead, "lead_number", totalLeadsCount - index)
    
    return recentLeads

    
@router.get("/allLeads")
def getAllLead(
    currentUser=Depends(authenticateUser),
    db: Session=Depends(fetchDatabase)
):
    workspaceId = currentUser["workspace_id"]

    userCountryStatement = (
        select(Countries)
        .join(Workspaces, Workspaces.country_id == Countries.country_id)
        .where(Workspaces.workspace_id == workspaceId)
    )

    country = db.scalar(userCountryStatement)

    userCountryISO = country.iso_code
    userCountryCurrencyCode = country.currency_code

    AllDeals = aliased(Deals)
    ActiveDeal = aliased(Deals)

    allLeads = db.execute(
        select(
            Leads,
            func.coalesce(func.sum(AllDeals.amount), 0).label("ltv"),
            func.coalesce(ActiveDeal.amount, 0).label("current_value")
        )
        .join(
            Workspaces,
            Workspaces.workspace_id == Leads.workspace_id
        )
        .outerjoin(
            AllDeals,
            (AllDeals.lead_id == Leads.lead_id) &
            (AllDeals.is_valid.is_(True))
        )
        .outerjoin(
            ActiveDeal,
            (ActiveDeal.deal_id == Leads.active_deal_id) &
            (ActiveDeal.is_valid.is_(True))
        )
        .where(Workspaces.workspace_id == workspaceId)
        .group_by(
            Leads.lead_id,
            ActiveDeal.amount
        )
        .order_by(Leads.lead_id.desc())
    ).all()

    return [
        {
            **{
                column.name: getattr(lead, column.name)
                for column in Leads.__table__.columns
            },
            "ltv": float(ltv) if ltv else "",
            "current_value": float(current_value) if current_value else "",
            "locale": userCountryISO,
            "currency": userCountryCurrencyCode
        }
        for lead, ltv, current_value in allLeads
    ]

@router.patch("/update/{lead_id}")
def updateLead(lead: UpdateLead, lead_id: int, currentUser = Depends(authenticateUser), db: Session = Depends(fetchDatabase)):
    workspaceId = currentUser["workspace_id"]
    try:
        leadWorkspaceId = db.scalar(
            select(Leads.workspace_id)
            .where(Leads.lead_id == lead_id)
        )

        if leadWorkspaceId != workspaceId:
            raise HTTPException(status_code=404, detail="Update Failed")
        
        prevLeadStatus = db.scalar(select(Leads.lead_status_id).where(Leads.lead_id == lead_id, Leads.workspace_id == workspaceId))
        currentLeadStatus = lead.lead_status_id
        hasActiveDeal = db.scalar(select(Leads.active_deal_id).where(Leads.lead_id == lead_id, Leads.workspace_id == workspaceId)) 
                
        if(hasActiveDeal is None and prevLeadStatus != currentLeadStatus and currentLeadStatus == 3): 
            result = db.execute(insert(Deals).values(lead_id = lead_id, workspace_id = workspaceId).returning(Deals.deal_id)) 
            dealId = result.scalar_one() 
            db.execute(update(Leads).where(Leads.lead_id == lead_id).values(active_deal_id = dealId)) 
        
        if(hasActiveDeal is not None and prevLeadStatus != currentLeadStatus and (currentLeadStatus == 3 or currentLeadStatus == 4)): 
            activeDealId = db.scalar(select(Leads.active_deal_id).where(Leads.lead_id == lead_id)) 
            db.execute(update(Deals).where(Deals.deal_id == activeDealId).values(is_valid = (currentLeadStatus == 3))) 
            
        if(hasActiveDeal is not None and prevLeadStatus != currentLeadStatus and currentLeadStatus not in (3,4)): 
            db.execute(update(Leads).where(Leads.lead_id == lead_id).values(active_deal_id = None)) 
                
        db.execute(update(Leads).where(Leads.lead_id == lead_id, Leads.workspace_id == workspaceId).values(**lead.model_dump(exclude_unset=True)))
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
def deleteLead(lead_id: int, currentUser = Depends(authenticateUser), db: Session = Depends(fetchDatabase)):
    workspaceId = currentUser["workspace_id"]
    db.execute(update(Leads).where(Leads.lead_id == lead_id, Leads.workspace_id == workspaceId).values(active_deal_id=None))
    db.execute(delete(Deals).where(Deals.lead_id == lead_id, Deals.workspace_id == workspaceId))
    result = db.execute(
        delete(Leads).where(
            Leads.lead_id == lead_id,
            Leads.workspace_id == workspaceId
        )
    )

    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Delete failed")

    db.commit()
    
@router.delete("/bulk-delete")
def bulkDelete(body: bulkDeleteLeads, currentUser = Depends(authenticateUser), db: Session = Depends(fetchDatabase)):
    workspaceId = currentUser["workspace_id"]
    db.execute(update(Leads).where(Leads.lead_id.in_(body.leadId), Leads.workspace_id == workspaceId).values(active_deal_id=None))
    db.execute(delete(Deals).where(Deals.lead_id.in_(body.leadId), Deals.workspace_id == workspaceId))
    result = db.execute(
        delete(Leads).where(
            Leads.lead_id.in_(body.leadId),
            Leads.workspace_id == workspaceId
        )
    )

    if result.rowcount == 0:
        raise HTTPException(status_code=404, detail="Delete failed")

    db.commit()
    

    
@router.get("/find")
def findLead(first_name: str, lead_id: int | None = None, email: str | None = None, phone: str | None = None, currentUser = Depends(authenticateUser), db: Session = Depends(fetchDatabase)):
    workspaceId = currentUser["workspace_id"]
    if(lead_id is not None):
        lead = db.scalar(select(Leads).where(Leads.workspace_id == workspaceId, Leads.lead_id == lead_id))
        if lead is None:
            raise HTTPException(status_code=404, detail="Lead not found")
        isRepeatBuyer = db.scalar(select(func.count(Deals.deal_id)).join(Leads, Deals.lead_id == Leads.lead_id).where(Leads.workspace_id == workspaceId, Leads.lead_id == lead.lead_id, Leads.repeated_on.is_not(None), Deals.is_valid.is_(True))) >= 2 or db.scalar(select(Deals.lead_id).join(Leads, Deals.lead_id == Leads.lead_id).where(Leads.lead_id == lead.lead_id, Leads.repeated_on.is_not(None), func.abs(func.extract("epoch", Leads.created_at - Leads.repeated_on)) <= 10, Deals.is_valid.is_(True))) is not None
        totalRevenue = db.scalar(select(func.sum(Deals.amount)).where(Deals.workspace_id == workspaceId, Deals.lead_id == lead.lead_id, Deals.is_valid.is_(True)))
        lead = {**lead.__dict__, "isRepeatBuyer": isRepeatBuyer, "totalRevenue" : totalRevenue}
    else:
        if(email and phone):
            lead = db.scalar(select(Leads).where(Leads.workspace_id == workspaceId, func.lower(Leads.first_name) == func.lower(first_name), func.lower(Leads.email) == func.lower(email), Leads.phone == phone))
            if lead is None:
                raise HTTPException(status_code=404, detail="Lead not found")
            isRepeatBuyer = db.scalar(select(func.count(Deals.deal_id)).join(Leads, Deals.lead_id == Leads.lead_id).where(Leads.workspace_id == workspaceId, Leads.lead_id == lead.lead_id, Leads.repeated_on.is_not(None), Deals.is_valid.is_(True))) >= 2 or db.scalar(select(Deals.lead_id).join(Leads, Deals.lead_id == Leads.lead_id).where(Leads.lead_id == lead.lead_id, Leads.repeated_on.is_not(None), func.abs(func.extract("epoch", Leads.created_at - Leads.repeated_on)) <= 10, Deals.is_valid.is_(True))) is not None
            totalRevenue = db.scalar(select(func.sum(Deals.amount)).where(Deals.workspace_id == workspaceId, Deals.lead_id == lead.lead_id, Deals.is_valid.is_(True)))
            lead = {**lead.__dict__, "isRepeatBuyer": isRepeatBuyer, "totalRevenue" : totalRevenue}
        elif(not email and phone):
            lead = db.scalar(select(Leads).where(Leads.workspace_id == workspaceId, func.lower(Leads.first_name) == func.lower(first_name), Leads.phone == phone))
            if lead is None:
                raise HTTPException(status_code=404, detail="Lead not found")
            isRepeatBuyer = db.scalar(select(func.count(Deals.deal_id)).join(Leads, Deals.lead_id == Leads.lead_id).where(Leads.workspace_id == workspaceId, Leads.lead_id == lead.lead_id, Leads.repeated_on.is_not(None), Deals.is_valid.is_(True))) >= 2 or db.scalar(select(Deals.lead_id).join(Leads, Deals.lead_id == Leads.lead_id).where(Leads.lead_id == lead.lead_id, Leads.repeated_on.is_not(None), func.abs(func.extract("epoch", Leads.created_at - Leads.repeated_on)) <= 10, Deals.is_valid.is_(True))) is not None
            totalRevenue = db.scalar(select(func.sum(Deals.amount)).where(Deals.workspace_id == workspaceId, Deals.lead_id == lead.lead_id, Deals.is_valid.is_(True)))
            lead = {**lead.__dict__, "isRepeatBuyer": isRepeatBuyer, "totalRevenue" : totalRevenue}
        elif(email and not phone):
            lead = db.scalar(select(Leads).where(Leads.workspace_id == workspaceId, func.lower(Leads.first_name) == func.lower(first_name),func.lower(Leads.email) == func.lower(email)))
            if lead is None:
                raise HTTPException(status_code=404, detail="Lead not found")
            isRepeatBuyer = db.scalar(select(func.count(Deals.deal_id)).join(Leads, Deals.lead_id == Leads.lead_id).where(Leads.workspace_id == workspaceId, Leads.lead_id == lead.lead_id, Leads.repeated_on.is_not(None), Deals.is_valid.is_(True))) >= 2 or db.scalar(select(Deals.lead_id).join(Leads, Deals.lead_id == Leads.lead_id).where(Leads.lead_id == lead.lead_id, Leads.repeated_on.is_not(None), func.abs(func.extract("epoch", Leads.created_at - Leads.repeated_on)) <= 10, Deals.is_valid.is_(True))) is not None
            totalRevenue = db.scalar(select(func.sum(Deals.amount)).where(Deals.workspace_id == workspaceId, Deals.lead_id == lead.lead_id, Deals.is_valid.is_(True)))
            lead = {**lead.__dict__, "isRepeatBuyer": isRepeatBuyer, "totalRevenue" : totalRevenue}
    return lead

@router.post("/add")
@router.post("/add")
def addLead(
    lead: AddLead,
    currentUser=Depends(authenticateUser),
    db: Session = Depends(fetchDatabase)
):
    try:
        leadData = lead.model_dump(exclude_none=True)
        leadData["workspace_id"] = currentUser["workspace_id"]

        resultLeadId = db.execute(
            insert(Leads)
            .values(**leadData)
            .returning(Leads.lead_id)
        )
        leadId = resultLeadId.scalar_one()

        # Create a deal when the lead is added as Closed.
        if lead.lead_status_id == 3:
            resultDealId = db.execute(
                insert(Deals)
                .values(
                    lead_id=leadId,
                    workspace_id=currentUser["workspace_id"]
                )
                .returning(Deals.deal_id)  # Important!
            )

            dealId = resultDealId.scalar_one()

            db.execute(
                update(Leads)
                .where(Leads.lead_id == leadId)
                .values(active_deal_id=dealId)
            )

        db.commit()
        return leadId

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

    except Exception:
        db.rollback()
        raise
    
@router.post("/revenue")
def addRevenue(
    lead: AddRevenue,
    currentUser=Depends(authenticateUser),
    db: Session = Depends(fetchDatabase)
):
    workspaceId = currentUser["workspace_id"]

    try:
        activeDealId = db.scalar(
            select(Leads.active_deal_id).where(
                Leads.lead_id == lead.lead_id,
                Leads.workspace_id == workspaceId
            )
        )

        if activeDealId is None:
            raise HTTPException(
                status_code=404,
                detail="No active deal found for this lead"
            )

        result = db.execute(
            update(Deals)
            .where(
                Deals.deal_id == activeDealId,
                Deals.lead_id == lead.lead_id,
                Deals.workspace_id == workspaceId
            )
            .values(amount=lead.amount)
        )

        if result.rowcount == 0:
            raise HTTPException(
                status_code=404,
                detail="Deal not found"
            )

        db.commit()
        return {"message": "Revenue added successfully"}

    except Exception:
        db.rollback()
        raise