from sqlalchemy import Integer, String
from sqlalchemy.orm import Mapped, mapped_column, DeclarativeBase

class Base(DeclarativeBase):
    pass

class BusinessType(Base):
    __tablename__ = "business_types"
    
    business_type_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True
    )
    
    business_type: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        unique=True
    )