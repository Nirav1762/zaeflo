from datetime import datetime
from sqlalchemy import BigInteger, Integer, ForeignKey, String, TIMESTAMP, func, CheckConstraint
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from pydantic import BaseModel, EmailStr

class Base(DeclarativeBase):
    pass

class Leads(Base):
    __tablename__ = "leads"
    
    __table_args__ = (
        CheckConstraint(
            "nullif(trim(email), '') IS NOT NULL "
            "OR nullif(trim(phone), '') IS NOT NULL",
            name="leads_email_or_phone_check",
        ),
    )
    
    lead_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        nullable=False,
        autoincrement=True
    )
    
    workspace_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("workspaces.workspace_id"),
        nullable=False
    )
    
    first_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )
    
    last_name: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )
    
    email: Mapped[str | None] = mapped_column(
        String(255),
        nullable=True
    )
    
    company_name: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )
    
    phone: Mapped[str | None] = mapped_column(
        String(30),
        nullable=True
    )
    
    lead_source_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("lead_sources.lead_source_id"), 
        nullable=False
    )
    
    lead_status_id: Mapped[int] = mapped_column(
        Integer,
        ForeignKey("lead_statuses.lead_status_id"),
        nullable=False
    )
    
    created_at: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True),
        nullable=False,
        server_default=func.current_timestamp()
    )
    
    repeated_on: Mapped[datetime] = mapped_column(
        TIMESTAMP(timezone=True),
        nullable=True
    )
    
    active_deal_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("deals.deal_id"),
        nullable=True
    )
    
class UpdateLead(BaseModel):
    first_name : str
    last_name : str | None = None
    email : EmailStr | None = None
    phone : str | None = None
    company_name : str | None = None
    lead_source_id : int
    lead_status_id : int
    created_at: datetime | None = None
    repeated_on: datetime | None = None
    
    
class AddLead(BaseModel):
    first_name : str
    last_name : str | None = None
    email : EmailStr | None = None
    phone : str | None = None
    company_name : str | None = None
    lead_source_id : int
    lead_status_id : int
    created_at: datetime | None = None
    repeated_on: datetime | None = None
    
class AddRevenue(BaseModel):
    lead_id: int
    amount: int | None = None
    
class bulkDeleteLeads(BaseModel):
    leadId: list[int]