from sqlalchemy import Integer, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

class Base(DeclarativeBase):
    pass

class Countries(Base):
    __tablename__ = "countries"
    
    country_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )
    
    country_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False,
        unique=True
    )
    
    iso_code: Mapped[str] = mapped_column(
        String(2),
        nullable=False,
        unique=True
    )
    
    currency_code: Mapped[str] = mapped_column(
        String(10),
        nullable=False
    )
    
    timezone: Mapped[str] = mapped_column(
        String(50),
        nullable=False
    )
    
    financial_year_start: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )