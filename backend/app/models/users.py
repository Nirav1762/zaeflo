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
    
    user_theme: Mapped[str] = mapped_column(
        String(4),
        nullable=True
    )
    
class userSignIn(BaseModel):
    email: EmailStr
    password: str
    
class UpdateUser(BaseModel):
   first_name: str | None = None
   last_name: str | None = None
   email: EmailStr | None = None
   password: str | None = None
   user_theme: str | None = None