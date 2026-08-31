from dotenv import load_dotenv
from datetime import datetime, timedelta, timezone

import os
import jwt

load_dotenv()

jwtKey = os.getenv("JWT_SECRET_KEY")
algorithm = "HS256"

def createAccessToken(user_id: int, workspace_id: int):
    expiration = datetime.now(timezone.utc) + timedelta(hours=24)
    
    payload = {
        "sub": str(user_id),
        "workspace_id" : workspace_id,
        "exp": expiration
    }
    
    return jwt.encode(
        payload,
        jwtKey,
        algorithm=algorithm
    )

