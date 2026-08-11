from datetime import datetime
from sqlalchemy import BigInteger, Integer, ForeignKey, String, TIMESTAMP, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

class Base(DeclarativeBase):
    pass

class Leads(Base):
    __tablename__ = "leads"
    
    lead_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        nullable=False,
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
    
    last_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )
    
    email: Mapped[str] = mapped_column(
        String(255),
        nullable=False
    )
    
    company_name: Mapped[str | None] = mapped_column(
        String(100),
        nullable=True
    )
    
    phone: Mapped[str] = mapped_column(
        String(30),
        nullable=False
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
    
    