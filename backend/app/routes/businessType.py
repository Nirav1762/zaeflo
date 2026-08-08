from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.models.businessType import BusinessType    
from app.database.connection import sessionLocal

router = APIRouter(prefix="/app/business-type", tags=["Business Type"])

def fetchDatabase():
    try:
        db = sessionLocal()
        yield db
    finally:
        db.close()

@router.get("/")
def getBusinessType(db : Session = Depends(fetchDatabase)):
    statement = select(BusinessType)
    business_types = db.scalar(statement).all()
    return business_types