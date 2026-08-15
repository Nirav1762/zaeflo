from sqlalchemy import Integer, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

class Base(DeclarativeBase):
    pass

class LeadSources(Base):
    __tablename__ = "lead_sources"
    
    lead_source_id: Mapped[int] = mapped_column(
        Integer,
        primary_key=True,
        autoincrement=True,
    )
    
    source_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )