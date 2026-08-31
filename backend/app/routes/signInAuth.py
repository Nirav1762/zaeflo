from fastapi import APIRouter, Depends, HTTPException
from app.database.connection import sessionLocal

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError

from sqlalchemy import select
from sqlalchemy.orm import Session
from app.models.users import Users, userSignIn
from app.auth.jwt import createAccessToken

router = APIRouter(prefix="/user/sign-in", tags=["Sign In"])

hasher = PasswordHasher()

def fetchDatabase():
    try:
        db = sessionLocal()
        yield db
    finally:
        db.close()
        
        
@router.post("/")
def handleUserSignIn(user: userSignIn, db: Session = Depends(fetchDatabase)):
        existingUser = db.scalar(select(Users).where(Users.email == user.email))
        if(existingUser is not None):
            try:
                hasher.verify(existingUser.password_hash, user.password)
                accessToken = createAccessToken(user_id=existingUser.user_id, workspace_id=existingUser.workspace_id)
                return {"accessToken" : accessToken}
            except VerifyMismatchError:
                raise HTTPException(status_code=401, detail="Email or password is incorrect")
        else:
            raise HTTPException(status_code=401, detail="User does not exist")
                