from sqlalchemy import BigInteger, String, TEXT, ForeignKey
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from pydantic import BaseModel, EmailStr

class Base(DeclarativeBase):
    pass

class Users(Base):
    __tablename__ = "users"
    
    user_id: Mapped[int] = mapped_column(
        BigInteger,
        autoincrement=True,
        primary_key=True
    )
    
    workspace_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey("workspaces.workspace_id"),
        nullable=False,
    )
    
    first_name: Mapped[str] = mapped_column(
        String(100),
        nullable=False
    )
    
    last_name: Mapped[str] = mapped_column(
        String(100),
        nullable=True
    )
    
    email: Mapped[str] = mapped_column(
        String(255),
        unique=True,
        nullable=False
    )
    
    password_hash: Mapped[str] = mapped_column(
        TEXT,
        nullable=False
    )
    
class userSignIn(BaseModel):
    email: EmailStr
    password: str