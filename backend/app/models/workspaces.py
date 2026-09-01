from sqlalchemy import BigInteger, Integer, String
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

class Base(DeclarativeBase):
    pass

class Workspaces(Base):
    __tablename__ = "workspaces"
    
    workspace_id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
    )
    
    country_id: Mapped[int] = mapped_column(
        Integer,
        nullable=False
    )
    
    workspace_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )