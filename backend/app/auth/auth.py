import jwt

from fastapi import Depends, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials

from app.auth.jwt import jwtKey, algorithm


security = HTTPBearer()


def authenticateUser(
    credentials: HTTPAuthorizationCredentials = Depends(security)
):
    token = credentials.credentials

    try:
        payload = jwt.decode(
            token,
            jwtKey,
            algorithms=[algorithm],
        )

        user_id = int(payload["sub"])
        workspace_id = int(payload["workspace_id"])

        return {
            "user_id": user_id,
            "workspace_id": workspace_id,
        }

    except (
        jwt.InvalidTokenError,
        KeyError,
        ValueError,
        TypeError,
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token",
        )