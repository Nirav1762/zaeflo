from fastapi import APIRouter, Depends, HTTPException
from app.database.connection import sessionLocal

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError

from sqlalchemy import select, update
from sqlalchemy.orm import Session
from app.models.users import Users, userSignIn
from app.auth.jwt import createAccessToken

from app.auth.auth import authenticateUser
from app.models.users import UpdateUser
from app.models.workspaces import Workspaces

router = APIRouter(prefix="/api/user", tags=["User Details"])

hasher = PasswordHasher()

def fetchDatabase():
    try:
        db = sessionLocal()
        yield db
    finally:
        db.close()


@router.post("/sign-in")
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
        

@router.get("/verify-user")
def verifyUser(currentUser=Depends(authenticateUser)):
    return {
        "valid": True,
        "user_id": currentUser["user_id"],
        "workspace_id": currentUser["workspace_id"],
    }
    
@router.get("/")
def getUser(currentUser = Depends(authenticateUser), db: Session = Depends(fetchDatabase)):
    userId = currentUser["user_id"]
    workspaceId = currentUser["workspace_id"]
    
    User = db.scalar(select(Users).where(Users.user_id == userId, Users.workspace_id == workspaceId))
    Company = db.scalar(select(Workspaces.workspace_name).join(Users, Users.workspace_id == Workspaces.workspace_id).where(Users.workspace_id == workspaceId, Users.user_id == userId))
    return {
        "first_name" : User.first_name,
        "last_name" : User.last_name,
        "email" : User.email,
        "theme" : User.user_theme,
        "company" : Company
    }

@router.post("/update-user")
def updateUser(user: UpdateUser ,currentUser = Depends(authenticateUser), db: Session = Depends(fetchDatabase)):
    userId = currentUser["user_id"]
    workspaceId = currentUser["workspace_id"]
    
    updatedUserData = db.execute(update(Users).where(Users.user_id == userId, Users.workspace_id == workspaceId).values(**user.model_dump(exclude_unset=True)).returning(Users))
    updatedUser = updatedUserData.scalar_one()
    if updatedUser is None:
        raise HTTPException(status_code=404, detail="User not found")

    db.commit()

    return updatedUser