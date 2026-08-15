from sqlalchemy import Integer, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

class Base(DeclarativeBase):
    pass

class LeadStatus(Base):
    __tablename__ = "lead_statuses"
    
    lead_status_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )
    
    status_type: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )
    
    