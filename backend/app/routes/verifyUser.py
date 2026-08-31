from fastapi import APIRouter, Depends

from app.auth.auth import authenticateUser

router = APIRouter(prefix="/api/verify-user", tags=["Verify User"])


@router.get("/")
def verifyUser(currentUser=Depends(authenticateUser)):
    return {
        "valid": True,
        "user_id": currentUser["user_id"],
        "workspace_id": currentUser["workspace_id"],
    }