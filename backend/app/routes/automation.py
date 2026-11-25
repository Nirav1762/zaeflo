
from fastapi import APIRouter, HTTPException
import httpx
import os

router = APIRouter(prefix="/automation", tags=["Automation"])

N8N_URL = "https://ground-headlock-bogus.ngrok-free.dev"

@router.get("/")
async def get_workflows():

    api_key = os.getenv("N8N_KEY")
    project_id = os.getenv("PROJECT_ID")

    if not api_key:
        raise HTTPException(500, "N8N_KEY missing")

    async with httpx.AsyncClient(timeout=30) as client:

        response = await client.get(
            f"{N8N_URL}/api/v1/projects/{project_id}/folders",
            headers={
                "X-N8N-API-KEY": api_key
            }
        )

        print("STATUS:", response.status_code)
        print("BODY:", response.text)

        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail={
                    "n8n_status": response.status_code,
                    "message": response.text
                }
            )

        return response.json()
