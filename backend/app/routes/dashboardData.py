from fastapi import APIRouter, Depends
from sqlalchemy import select, func
from sqlalchemy.orm import Session

from app.models.leads import Leads
from app.models.workspaces import Workspaces
from app.models.countries import Countries
from app.models.deals import Deals



from app.database.connection import sessionLocal

from datetime import datetime, timezone
from dateutil.relativedelta import relativedelta

router = APIRouter(prefix="/api/dashboard-data")

def fetchDatabase():
    try:
        db = sessionLocal()
        yield db
    finally:
        db.close()
    

@router.get("/")

def getDashboardData(db: Session = Depends(fetchDatabase)):    
    userCountryStatement = select(Countries).join(Workspaces, Workspaces.country_id == Countries.country_id).where(Workspaces.workspace_id == 1)
    country = db.scalar(userCountryStatement)

    userCountryISO = country.iso_code
    userCountryCurrencyCode = country.currency_code
    
    now = datetime.now(timezone.utc)
    currentQuarter = (now.month - 1) // 3 + 1
    currentMonthDate = datetime(now.year, now.month, 1)
    currentMonthMinusOneDate = currentMonthDate - relativedelta(months=1)
    currentMonthMinusTwoDate = currentMonthDate - relativedelta(months=2)
    
    
    yearlyRevenueStatement = select(func.sum(Deals.amount)).join(Leads, Leads.lead_id == Deals.lead_id).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == 1).where(Deals.closed_at >= func.date_trunc("year", func.current_timestamp()))
    monthlyRevenueStatement = select(func.sum(Deals.amount)).join(Leads, Leads.lead_id == Deals.lead_id).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == 1).where(Deals.closed_at >= func.date_trunc("month", func.current_timestamp()))
    yearlyLeadStatement = select(func.count(Leads.lead_id)).join(Workspaces ,Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == 1).where(Leads.created_at >= func.date_trunc("year", func.current_timestamp()))
    monthlyLeadStatement = select(func.count(Leads.lead_id)).join(Workspaces ,Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == 1).where(Leads.created_at >= func.date_trunc("month", func.current_timestamp()))
    yearlyClosedLeadStatement = select(func.count(Leads.lead_id)).join(Workspaces ,Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == 1).where(Leads.lead_status_id == 3, Leads.created_at >= func.date_trunc("year", func.current_timestamp()))
    monthlyClosedLeadStatement = select(func.count(Leads.lead_id)).join(Workspaces ,Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == 1).where(Leads.lead_status_id == 3, Leads.created_at >= func.date_trunc("month", func.current_timestamp()))
    
    monthMinusOneRevenueStatement = select(func.sum(Deals.amount)).join(Leads, Leads.lead_id == Deals.lead_id).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == 1).where(Deals.closed_at >= currentMonthMinusOneDate, Deals.closed_at < currentMonthDate)
    monthMinusTwoRevenueStatement = select(func.sum(Deals.amount)).join(Leads, Leads.lead_id == Deals.lead_id).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == 1).where(Deals.closed_at >= currentMonthMinusTwoDate, Deals.closed_at < currentMonthMinusOneDate)
    monthMinusOneLeadsStatement = select(func.count(Leads.lead_id)).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == 1).where(Leads.created_at >= currentMonthMinusOneDate, Leads.created_at < currentMonthDate)
    monthMinusTwoLeadsStatement = select(func.count(Leads.lead_id)).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == 1).where(Leads.created_at >= currentMonthMinusTwoDate, Leads.created_at < currentMonthMinusOneDate)
    monthMinusOneLeadsClosedStatement = select(func.count(Leads.lead_id)).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == 1).where(Leads.lead_status_id == 3, Leads.created_at >= currentMonthMinusOneDate, Leads.created_at < currentMonthDate)
    monthMinusTwoLeadsClosedStatement = select(func.count(Leads.lead_id)).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == 1).where(Leads.lead_status_id == 3, Leads.created_at >= currentMonthMinusTwoDate, Leads.created_at < currentMonthMinusOneDate)
    
        
    totalYearlyRevenue = db.scalar(yearlyRevenueStatement)    
    totalMonthlyRevenue = db.scalar(monthlyRevenueStatement)    
    totalYearlyLeads  = db.scalar(yearlyLeadStatement)
    totalMonthlyLeads = db.scalar(monthlyLeadStatement)
    totalYearlyLeadsClosed = db.scalar(yearlyClosedLeadStatement)    
    totalMonthlyLeadsClosed = db.scalar(monthlyClosedLeadStatement)   
    totalMonthlyMinusOneRevenue = db.scalar(monthMinusOneRevenueStatement)
    totalMonthlyMinusTwoRevenue= db.scalar(monthMinusTwoRevenueStatement)
    totalMonthlyMinusOneLeads = db.scalar(monthMinusOneLeadsStatement)
    totalMonthlyMinusTwoLeads= db.scalar(monthMinusTwoLeadsStatement)
    totalMonthlyMinusOneLeadsClosed = db.scalar(monthMinusOneLeadsClosedStatement)
    totalMonthlyMinusTwoLeadsClosed= db.scalar(monthMinusTwoLeadsClosedStatement)
    
    monthlyRevenueGrowth = 0
    if (totalMonthlyMinusOneRevenue is not None and totalMonthlyMinusTwoRevenue not in (None, 0)):
        monthlyRevenueGrowth = round(((totalMonthlyMinusOneRevenue / totalMonthlyMinusTwoRevenue) - 1) * 100,2)
        
    monthlyConversionGrowth = 0
    if (totalMonthlyMinusOneLeadsClosed is not None and totalMonthlyMinusTwoLeadsClosed not in (None, 0)):
        monthlyMinusOneConversion = round((totalMonthlyMinusOneLeadsClosed/ totalMonthlyMinusOneLeads) * 100, 2)
        monthlyMinusTwoConversion = round((totalMonthlyMinusTwoLeadsClosed/ totalMonthlyMinusTwoLeads) * 100, 2)
        
        monthlyLeadsClosedGrowth = round(((monthlyMinusOneConversion / monthlyMinusTwoConversion) - 1) * 100,2)
        
    monthlyLeadsGrowth = 0
    if (totalMonthlyMinusOneLeads is not None and totalMonthlyMinusTwoLeads not in (None, 0)):
        monthlyLeadsGrowth = round(((totalMonthlyMinusOneLeads / totalMonthlyMinusTwoLeads) - 1) * 100,2)
    
    monthlyLeadsClosedGrowth = 0
    if (totalMonthlyMinusOneLeadsClosed is not None and totalMonthlyMinusTwoLeadsClosed not in (None, 0)):
        monthlyLeadsClosedGrowth = round(((totalMonthlyMinusOneLeadsClosed / totalMonthlyMinusTwoLeadsClosed) - 1) * 100,2)
        

        
    yearlyConversionRate = round((totalYearlyLeadsClosed/ totalYearlyLeads) * 100, 2)
    monthlyConversionRate = round((totalMonthlyLeadsClosed/ totalMonthlyLeads) * 100, 2)
    
    
    return {
        "currentQuarter" : currentQuarter,
        "isoCode" : userCountryISO,
        "currencyCode" : userCountryCurrencyCode,
        "yearlyRevenue" : totalYearlyRevenue,
        "monthlyRevenue" : totalMonthlyRevenue,
        "monthlyRevenueGrowth" : monthlyRevenueGrowth,
        "monthlyConversionGrowth" : monthlyConversionGrowth,
        "monthlyLeadsGrowth" : monthlyLeadsGrowth,
        "monthlyLeadsClosedGrowth" : monthlyLeadsClosedGrowth,
        "yearlyLeads" : totalYearlyLeads,
        "monthlyLeads" : totalMonthlyLeads,
        "yearlyClosedLeads" : totalYearlyLeadsClosed,
        "monthlyClosedLeads" : totalMonthlyLeadsClosed,
        "yearlyConversionRate" : yearlyConversionRate,
        "monthlyConversionRate" : monthlyConversionRate
    }