from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.connection import sessionLocal
from app.models.countries import Countries

router = APIRouter(prefix="/api/countries", tags=["Countries"])

def fetchDatabase():
    try:
        db = sessionLocal()
        yield db
    finally:
        db.close()

@router.get("/")
def getCountries(db: Session = Depends(fetchDatabase)):
    statement = select(Countries.country_name).where(Countries.country_id == 1)
    countryName = db.scalar(statement)
    return countryName