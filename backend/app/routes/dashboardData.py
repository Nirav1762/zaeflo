from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models.leads import Leads
from app.models.workspaces import Workspaces
from app.models.countries import Countries



from app.database.connection import sessionLocal

from datetime import datetime, timezone

router = APIRouter(prefix="/api/dashboard-data")

def fetchDatabase():
    try:
        db = sessionLocal()
        yield db
    finally:
        db.close()
    

@router.get("/")

def getDashboardData(db: Session = Depends(fetchDatabase)):
    now = datetime.now(timezone.utc)
    
    userCountry = select(Countries.financial_year_start).join(Workspaces, Workspaces.country_id == Countries.country_id).where(Workspaces.workspace_id == 1)
    userQuarterStart = db.scalar(userCountry)
    
    
    start_month = userQuarterStart  
    
    months_since_start = (now.month - start_month) % 12
    quarter_start_month = start_month + (months_since_start // 3) * 3

    if quarter_start_month > 12:
        quarter_start_month -= 12

    quarter_start = datetime(
        now.year if quarter_start_month <= now.month else now.year - 1,
        quarter_start_month,
        1
    )
    quarterlyLeadStatement = select(func.count(Leads.lead_id)).where(Leads.created_at >= quarter_start)
    monthlyLeadStatement = select(func.count(Leads.lead_id)).where(Leads.created_at >= func.date_trunc("month", func.current_timestamp()))
    QuarterlyClosedLeadStatement = select(func.count(Leads.lead_id)).where(Leads.lead_status_id == 3, Leads.created_at >= quarter_start)
    MonthlyClosedLeadStatement = select(func.count(Leads.lead_id)).where(Leads.lead_status_id == 3, Leads.created_at >= func.date_trunc("month", func.current_timestamp()))
        
    totalQuarterlyLeads  = db.scalar(quarterlyLeadStatement)
    totalMonthlyLeads = db.scalar(monthlyLeadStatement)
    totalQuarterlyLeadsClosed = db.scalar(QuarterlyClosedLeadStatement)    
    totalMonthlyLeadsClosed = db.scalar(MonthlyClosedLeadStatement)    
    
    quarterlyConversionRate = (totalQuarterlyLeadsClosed/ totalQuarterlyLeads) * 100
    monthlyConversionRate = (totalMonthlyLeadsClosed/ totalMonthlyLeads) * 100
    
    print("Financial year starts:", userQuarterStart)
    
    
    return {
        "quarterlyLeads" : totalQuarterlyLeads,
        "monthlyLeads" : totalMonthlyLeads,
        "quarterlyClosedLeads" : totalQuarterlyLeadsClosed,
        "monthlyClosedLeads" : totalMonthlyLeadsClosed,
        "quarterlyConversionRate" : quarterlyConversionRate,
        "monthlyConversionRate" : monthlyConversionRate
    }