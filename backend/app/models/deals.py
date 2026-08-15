from sqlalchemy import BigInteger, Numeric, TIMESTAMP, ForeignKey, func
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column
from datetime import datetime

class Base(DeclarativeBase):
    pass

class Deals(Base):
    __tablename__ = "deals"
    
    deal_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )
    
    lead_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("leads.lead_id"),
        nullable=False
    )
    
    amount: Mapped[int] = mapped_column(
        Numeric,
    )
    
    closed_at: Mapped[datetime] = mapped_column(
        TIMESTAMP,
        nullable=False,
        default=func.current_timestamp()
    )