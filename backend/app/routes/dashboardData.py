from fastapi import APIRouter, Depends
from app.database.connection import sessionLocal

from sqlalchemy import select, func, and_
from sqlalchemy.orm import Session

from app.models.leads import Leads
from app.models.workspaces import Workspaces
from app.models.countries import Countries
from app.models.deals import Deals


from datetime import datetime, timezone
from dateutil.relativedelta import relativedelta

from app.auth.auth import authenticateUser

router = APIRouter(prefix="/api/dashboard-data", tags=["Dashboard Data"])

def fetchDatabase():
    try:
        db = sessionLocal()
        yield db
    finally:
        db.close()
    

@router.get("/")
def getDashboardData(currentUser = Depends(authenticateUser) ,db: Session = Depends(fetchDatabase)):    
    workspaceId = currentUser["workspace_id"]
    userCountryStatement = select(Countries).join(Workspaces, Workspaces.country_id == Countries.country_id).where(Workspaces.workspace_id == workspaceId)
    country = db.scalar(userCountryStatement)

    userCountryISO = country.iso_code
    userCountryCurrencyCode = country.currency_code
    
    now = datetime.now(timezone.utc)
    currentQuarter = (now.month - 1) // 3 + 1
    currentMonthDate = datetime(now.year, now.month, 1)
    previousMonthDate = currentMonthDate - relativedelta(months=1)
    
    currentYear = now.year
    currentYearDate = datetime(currentYear, 1, 1)
    previousYearDate = currentYearDate - relativedelta(year=1)
    
    endOfMonth = currentMonthDate + relativedelta(months=1) - relativedelta(days=1)
    endOfYear = currentYearDate + relativedelta(years=1) - relativedelta(days=1)
    
    totalLeadsStatement = select(func.count(Leads.lead_id)).where(Leads.workspace_id == workspaceId)
    
    yearlyRevenueStatement = select(func.sum(Deals.amount)).join(Leads, Leads.lead_id == Deals.lead_id).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == workspaceId).where(Deals.closed_at >= func.date_trunc("year", func.current_timestamp()), Deals.is_valid.is_(True))
    monthlyRevenueStatement = select(func.sum(Deals.amount)).join(Leads, Leads.lead_id == Deals.lead_id).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == workspaceId).where(Deals.closed_at >= func.date_trunc("month", func.current_timestamp()), Deals.is_valid.is_(True))
    yearlyLeadStatement = select(func.count(Leads.lead_id)).join(Workspaces ,Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == workspaceId).where(Leads.created_at >= func.date_trunc("year", func.current_timestamp()))
    monthlyLeadStatement = select(func.count(Leads.lead_id)).join(Workspaces ,Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == workspaceId).where(Leads.created_at >= func.date_trunc("month", func.current_timestamp()))
    yearlyClosedLeadStatement = select(func.count(func.distinct(Deals.lead_id))).join(Leads, Leads.lead_id == Deals.lead_id).join(Workspaces ,Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == workspaceId).where(Deals.closed_at >= func.date_trunc("year", func.current_timestamp()), Deals.is_valid.is_(True))
    monthlyClosedLeadStatement = select(func.count(func.distinct(Deals.lead_id))).join(Leads, Leads.lead_id == Deals.lead_id).join(Workspaces ,Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == workspaceId).where(Deals.closed_at >= func.date_trunc("month", func.current_timestamp()), Deals.is_valid.is_(True))
    
    monthlyRepeatedLeadsClosedStatement = select(func.count(func.distinct(Deals.lead_id))).join(Leads, Deals.lead_id == Leads.lead_id).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == workspaceId, Leads.repeated_on.is_not(None), Deals.closed_at >= func.date_trunc("month", func.current_timestamp()), Deals.closed_at >= Leads.repeated_on, Deals.is_valid.is_(True))  
    yearlyRepeatedLeadsClosedStatement = select(func.count(func.distinct(Deals.lead_id))).join(Leads, Deals.lead_id == Leads.lead_id).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == workspaceId, Leads.repeated_on.is_not(None), Deals.closed_at >= func.date_trunc("year", func.current_timestamp()), Deals.closed_at >= Leads.repeated_on,  Deals.is_valid.is_(True))        
    monthlyRepeatedRevenueStatement = select(func.sum(Deals.amount)).join(Leads, Deals.lead_id == Leads.lead_id).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == workspaceId, Leads.repeated_on.is_not(None), Deals.closed_at >= func.date_trunc("month", func.current_timestamp()), Deals.closed_at >= Leads.repeated_on, Deals.is_valid.is_(True))
    yearlyRepeatedRevenueStatement = select(func.sum(Deals.amount)).join(Leads, Deals.lead_id == Leads.lead_id).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == workspaceId, Leads.repeated_on.is_not(None), Deals.closed_at >= func.date_trunc("year", func.current_timestamp()), Deals.closed_at >= Leads.repeated_on, Deals.is_valid.is_(True))
        
    previousMonthRevenueStatement = select(func.sum(Deals.amount)).join(Leads, Leads.lead_id == Deals.lead_id).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == workspaceId).where(Deals.closed_at >= previousMonthDate, Deals.closed_at < currentMonthDate, Deals.is_valid.is_(True))
    previousMonthLeadsStatement = select(func.count(Leads.lead_id)).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == workspaceId).where(Leads.created_at >= previousMonthDate, Leads.created_at < currentMonthDate)
    previousMonthLeadsClosedStatement = select(func.count(func.distinct(Deals.lead_id))).join(Leads, and_(Leads.lead_id == Deals.lead_id, Leads.repeated_on.is_(None))).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == workspaceId).where(Deals.closed_at >= previousMonthDate, Deals.closed_at < currentMonthDate, Deals.is_valid.is_(True))
    previousYearRevenueStatement = select(func.sum(Deals.amount)).join(Leads, Leads.lead_id == Deals.lead_id).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == workspaceId).where(Deals.closed_at >= previousYearDate, Deals.closed_at < currentYearDate, Deals.is_valid.is_(True))
        
    monthlyRevenueChartStatement = (select(func.date_trunc("month", Deals.closed_at).label("month"),func.sum(Deals.amount).label("revenue")).join(Leads, Leads.lead_id == Deals.lead_id).join(Workspaces, Workspaces.workspace_id == Leads.workspace_id).where(Workspaces.workspace_id == workspaceId,Deals.closed_at >= currentYearDate,Deals.closed_at < currentYearDate + relativedelta(years=1), Deals.is_valid.is_(True)).group_by(func.date_trunc("month", Deals.closed_at)).order_by(func.date_trunc("month", Deals.closed_at)))   
    
        
    totalYearlyRevenue = db.scalar(yearlyRevenueStatement)    
    totalMonthlyRevenue = db.scalar(monthlyRevenueStatement)    
    totalYearlyLeads = db.scalar(yearlyLeadStatement)
    totalMonthlyLeads = db.scalar(monthlyLeadStatement)
    totalYearlyLeadsClosed = db.scalar(yearlyClosedLeadStatement)    
    totalMonthlyLeadsClosed = db.scalar(monthlyClosedLeadStatement)   
    totalPreviousMonthRevenue = db.scalar(previousMonthRevenueStatement)
    totalPreviousMonthLeads = db.scalar(previousMonthLeadsStatement)
    totalPreviousMonthLeadsClosed = db.scalar(previousMonthLeadsClosedStatement)
    totalPreviousYearRevenue = db.scalar(previousYearRevenueStatement)
    monthlyRevenueResults = db.execute(monthlyRevenueChartStatement).all()
    totalLeads = db.scalar(totalLeadsStatement)
    
    totalMonthlyRepeatedLeadsClosed = db.scalar(monthlyRepeatedLeadsClosedStatement)
    totalYearlyRepeatedLeadsClosed = db.scalar(yearlyRepeatedLeadsClosedStatement)
    totalMonthlyRepeatedRevenue = db.scalar(monthlyRepeatedRevenueStatement)
    totalYearlyRepeatedRevenue = db.scalar(yearlyRepeatedRevenueStatement)
    
   
    monthlyRevenueGrowth = 0
    if (totalPreviousMonthRevenue not in (None,0) and totalMonthlyRevenue not in (None,0)):
        monthlyRevenueGrowth = round(((totalMonthlyRevenue / totalPreviousMonthRevenue) - 1) * 100,2)
        if (monthlyRevenueGrowth < 0 and now.day != endOfMonth.day):
            monthlyRevenueGrowth = 0
    
    yearlyConversionRate = 0
    if(totalYearlyLeadsClosed not in (None,0) and totalYearlyLeads not in (None,0)):   
        yearlyConversionRate = round((totalYearlyLeadsClosed / totalYearlyLeads) * 100)
        
    monthlyConversionRate = 0
    if(totalMonthlyLeadsClosed not in (None,0) and totalMonthlyLeads not in (None,0)):
        monthlyConversionRate = round((totalMonthlyLeadsClosed / totalMonthlyLeads) * 100)
        
    monthlyConversionGrowth = 0
    if (totalPreviousMonthLeadsClosed not in (None,0) and totalPreviousMonthLeads not in (None,0) and monthlyConversionRate not in (None, 0)):
        previousMonthConversion = round((totalPreviousMonthLeadsClosed/ totalPreviousMonthLeads) * 100, 2)
        monthlyConversionGrowth = round( monthlyConversionRate - previousMonthConversion, 2)
        if (monthlyConversionGrowth < 0 and now.day != endOfMonth.day):
            monthlyConversionGrowth = 0
        
    monthlyLeadsGrowth = 0
    if (totalPreviousMonthLeads not in (None,0) and totalMonthlyLeads not in (None,0)):
        monthlyLeadsGrowth = round(((totalMonthlyLeads / totalPreviousMonthLeads) - 1) * 100,2)
        if (monthlyLeadsGrowth < 0 and now.day != endOfMonth.day):
            monthlyLeadsGrowth = 0
    
    monthlyLeadsClosedGrowth = 0
    if (totalPreviousMonthLeadsClosed not in (None,0) and totalMonthlyLeadsClosed not in (None,0)):
        monthlyLeadsClosedGrowth = round(((totalMonthlyLeadsClosed / totalPreviousMonthLeadsClosed) - 1) * 100,2)
        if (monthlyLeadsClosedGrowth < 0 and now.day != endOfMonth.day):
            monthlyLeadsClosedGrowth = 0
    
    yearlyRevenueGrowth = 0
    if(totalPreviousYearRevenue not in (None,0) and totalYearlyRevenue not in (None,0)):
        yearlyRevenueGrowth = round(((totalYearlyRevenue / totalPreviousYearRevenue) - 1) * 100,2)
        if (yearlyRevenueGrowth < 0 and now.day != endOfYear.day):
            yearlyRevenueGrowth = 0
        
        
    revenueByMonth = { row.month.month: row.revenue for row in monthlyRevenueResults }
    chartData = []
    
    for month in range(1, 13):
        if month > now.month:
            revenue = None
        else:
            revenue = revenueByMonth.get(month, 0)

        chartData.append({
            "month": datetime(currentYear, month, 1).strftime("%B"),
            "revenue": revenue
        })
        
    
    return {
        "currentQuarter" : currentQuarter,
        "isoCode" : userCountryISO,
        "currencyCode" : userCountryCurrencyCode,
        "yearlyRevenue" : totalYearlyRevenue,
        "monthlyRevenue" : totalMonthlyRevenue,
        "monthlyRevenueGrowth" : monthlyRevenueGrowth,
        "yearlyConversionRate" : yearlyConversionRate,
        "monthlyConversionRate" : monthlyConversionRate,
        "monthlyConversionGrowth" : monthlyConversionGrowth,
        "yearlyLeads" : totalYearlyLeads,
        "monthlyLeads" : totalMonthlyLeads,
        "monthlyLeadsGrowth" : monthlyLeadsGrowth,
        "yearlyClosedLeads" : totalYearlyLeadsClosed,
        "monthlyClosedLeads" : totalMonthlyLeadsClosed,
        "monthlyLeadsClosedGrowth" : monthlyLeadsClosedGrowth,
        "yearlyRevenueGrowth" : yearlyRevenueGrowth,
        "monthlyRepeatedRevenue" : totalMonthlyRepeatedRevenue,
        "yearlyRepeatedRevenue" : totalYearlyRepeatedRevenue,
        "monthlyRepeatedLeadsClosed" : totalMonthlyRepeatedLeadsClosed,
        "yearlyRepeatedLeadsClosed" : totalYearlyRepeatedLeadsClosed,
        "chartData" : chartData,
        "totalLeads" : totalLeads,
        
    }