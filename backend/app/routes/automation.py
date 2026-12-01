
from fastapi import Body, APIRouter, HTTPException
import os
import asyncio
import httpx

from typing import Any
from pydantic import BaseModel, Field

router = APIRouter(prefix="/automation", tags=["Automation"])
api_key = os.getenv("N8N_KEY")
n8n_url = os.getenv("N8N_URL")

# Workflows

@router.get("/workflows")
async def getWorkflows():
    if not api_key:
        raise HTTPException(500, "N8N_KEY missing")

    if not n8n_url:
        raise HTTPException(500, "N8N_URL missing")

    async with httpx.AsyncClient(timeout=30) as client:

        response = await client.get(
            f"{n8n_url}/api/v1/workflows",
            headers={
                "X-N8N-API-KEY": api_key
            }
        )

        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail={
                    "n8n_status": response.status_code,
                    "message": response.text
                }
            )

        return response.json()
    
@router.post("/workflows")
async def createWorkflow(workflow: dict = Body(...)):

    if not api_key:
        raise HTTPException(500, "N8N_KEY missing")

    if not n8n_url:
        raise HTTPException(500, "N8N_URL missing")

    headers = {
        "X-N8N-API-KEY": api_key,
        "Content-Type": "application/json"
    }

    async with httpx.AsyncClient(timeout=30) as client:

        # Get existing workflows
        response = await client.get(
            f"{n8n_url}/api/v1/workflows",
            headers=headers
        )

        if response.status_code != 200:
            raise HTTPException(502, response.text)

        existing_workflows = response.json().get("data", [])

        # Generate next workflow name
        existing_names = {
            item["name"] for item in existing_workflows
        }

        name = "My workflow"
        counter = 1

        while name in existing_names:
            name = f"My workflow {counter}"
            counter += 1

        # Create workflow
        workflow_data = {
            "name": name,
            "nodes": workflow.get("nodes", []),
            "connections": workflow.get("connections", {}),
            "settings": workflow.get("settings", {})
        }

        response = await client.post(
            f"{n8n_url}/api/v1/workflows",
            headers=headers,
            json=workflow_data
        )

        if response.status_code not in (200, 201):
            raise HTTPException(502, response.text)

        return response.json() 
    
@router.get("/insights/summary")
async def getInsights():
    if not api_key:
        raise HTTPException(500, "N8N_KEY missing")

    if not n8n_url:
        raise HTTPException(500, "N8N_URL missing")

    async with httpx.AsyncClient(timeout=30) as client:

        response = await client.get(
            f"{n8n_url}/api/v1/insights/summary",
            headers={
                "X-N8N-API-KEY": api_key
            }
        )

        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail={
                    "n8n_status": response.status_code,
                    "message": response.text
                }
            )

        return response.json()

@router.post("/workflows/duplicate")
async def duplicateWorkflow(workflow: dict = Body(...)):
    if not api_key:
        raise HTTPException(500, "N8N_KEY missing")

    if not n8n_url:
        raise HTTPException(500, "N8N_URL missing")

    workflowData = {
        "name": f"{workflow['name']} copy",
        "nodes": workflow["nodes"],
        "connections": workflow["connections"],
        "settings": workflow.get("settings", {})
    }

    async with httpx.AsyncClient(timeout=30) as client:

        response = await client.post(
            f"{n8n_url}/api/v1/workflows",
            headers={
                "X-N8N-API-KEY": api_key,
                "Content-Type": "application/json"
            },
            json=workflowData
        )

        if response.status_code not in (200, 201):
            raise HTTPException(
                status_code=502,
                detail={
                    "n8n_status": response.status_code,
                    "message": response.text
                }
            )

        return response.json()

@router.delete("/workflows/delete/{workflowId}")
async def deleteWorkflow(workflowId: str):
    if not api_key:
        raise HTTPException(500, "N8N_KEY missing")

    if not n8n_url:
        raise HTTPException(500, "N8N_URL missing")

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.delete(
            f"{n8n_url}/api/v1/workflows/{workflowId}",
            headers={
                "X-N8N-API-KEY": api_key,
                "Content-Type": "application/json"
            }
        )

        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail={
                    "n8n_status": response.status_code,
                    "message": response.text
                }
            )

        return response.json()
    
@router.post("/workflows/publish/{workflowId}")
async def publishWorkflow(workflowId: str):
    if not api_key:
        raise HTTPException(500, "N8N_KEY missing")

    if not n8n_url:
        raise HTTPException(500, "N8N_URL missing")

    async with httpx.AsyncClient(timeout=30) as client:

        response = await client.post(
            f"{n8n_url}/api/v1/workflows/{workflowId}/publish",
            headers={
                "X-N8N-API-KEY": api_key,
                "Content-Type": "application/json"
            }
        )

        if response.status_code not in (200, 201):
            raise HTTPException(
                status_code=502,
                detail={
                    "n8n_status": response.status_code,
                    "message": response.text
                }
            )

        return response.json()
    
@router.post("/workflows/unpublish/{workflowId}")
async def unpublishWorkflow(workflowId: str):
    if not api_key:
        raise HTTPException(500, "N8N_KEY missing")

    if not n8n_url:
        raise HTTPException(500, "N8N_URL missing")

    async with httpx.AsyncClient(timeout=30) as client:

        response = await client.post(
            f"{n8n_url}/api/v1/workflows/{workflowId}/unpublish",
            headers={
                "X-N8N-API-KEY": api_key,
                "Content-Type": "application/json"
            }
        )

        if response.status_code not in (200, 201):
            raise HTTPException(
                status_code=502,
                detail={
                    "n8n_status": response.status_code,
                    "message": response.text
                }
            )

        return response.json()

@router.put("/workflows/rename/{workflowId}")
async def renameWorkflow(workflowId: str, workflow: dict = Body(...)):
    if not api_key:
        raise HTTPException(500, "N8N_KEY missing")

    if not n8n_url:
        raise HTTPException(500, "N8N_URL missing")

    name = workflow.get("name")

    if not isinstance(name, str) or not name.strip():
        raise HTTPException(400, "Workflow name is required")

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.get(
            f"{n8n_url}/api/v1/workflows/{workflowId}",
            headers={
                "X-N8N-API-KEY": api_key,
                "Content-Type": "application/json"
            }
        )

        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail={
                    "n8n_status": response.status_code,
                    "message": response.text
                }
            )

        workflowData = response.json()

        update_data = {
            "name": name.strip(),
            "nodes": workflowData["nodes"],
            "connections": workflowData["connections"],
            "settings": workflowData.get("settings", {})
        }

        updateResponse = await client.put(
            f"{n8n_url}/api/v1/workflows/{workflowId}",
            headers={
                "X-N8N-API-KEY": api_key,
                "Content-Type": "application/json"
            },
            json=update_data
        )

        if updateResponse.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail={
                    "n8n_status": updateResponse.status_code,
                    "message": updateResponse.text
                }
            )

        return updateResponse.json()


# Integrations
CREDENTIAL_TYPES = [
    {
        "name": "Google Sheets OAuth2 API",
        "type": "googleSheetsOAuth2Api"
    },
    {
        "name": "Google Sheets Trigger OAuth2 API",
        "type": "googleSheetsTriggerOAuth2Api"
    },
    {
        "name": "Slack API",
        "type": "slackApi"
    }
]

class CreateCredentialRequest(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    type: str
    data: dict[str, Any]

def getN8nHeaders():
    if not api_key:
        raise HTTPException(
            status_code=500,
            detail="N8N_KEY missing"
        )

    if not n8n_url:
        raise HTTPException(
            status_code=500,
            detail="N8N_URL missing"
        )

    return {
        "X-N8N-API-KEY": api_key
    }

@router.get("/integrations")
async def getIntegrations():

    headers = getN8nHeaders()

    async with httpx.AsyncClient(timeout=30) as client:

        response = await client.get(
            f"{n8n_url}/api/v1/credentials",
            headers=headers
        )

        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail=response.text
            )

        credentials = response.json().get("data", [])

        async def testCredential(credential):

            credential_id = credential["id"]

            try:

                test_response = await client.post(
                    f"{n8n_url}/api/v1/credentials/{credential_id}/test",
                    headers=headers
                )

                if test_response.status_code != 200:
                    return {
                        **credential,
                        "connected": False,
                        "status": "error",
                        "error": test_response.text
                    }

                result = test_response.json()

                connected = result.get("status") == "OK"

                return {
                    **credential,
                    "connected": connected,
                    "status": (
                        "connected"
                        if connected
                        else "disconnected"
                    )
                }

            except Exception as e:

                return {
                    **credential,
                    "connected": False,
                    "status": "error",
                    "error": str(e)
                }

        results = await asyncio.gather(
            *[
                testCredential(credential)
                for credential in credentials
            ]
        )

        return {
            "total": len(results),
            "integrations": results
        }

@router.get("/integrations/credential-types")
async def getCredentialTypes():

    return {
        "types": CREDENTIAL_TYPES,
        "oauthRedirectUrl": (
            f"{n8n_url}/rest/oauth2-credential/callback"
            if n8n_url
            else None
        )
    }

@router.get("/integrations/credential-schema/{credential_type}")
async def getCredentialSchema(credential_type: str):

    headers = getN8nHeaders()
    allowed_types = {
        item["type"]
        for item in CREDENTIAL_TYPES
    }

    if credential_type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Unsupported credential type"
        )

    async with httpx.AsyncClient(timeout=30) as client:

        response = await client.get(
            f"{n8n_url}/api/v1/credentials/schema/{credential_type}",
            headers=headers
        )

        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail=response.text
            )

        return {
            "schema": response.json()
        }

@router.post("/credentials")
async def createCredential(payload: CreateCredentialRequest):

    headers = getN8nHeaders()
    allowed_types = {
        item["type"]
        for item in CREDENTIAL_TYPES
    }

    if payload.type not in allowed_types:
        raise HTTPException(
            status_code=400,
            detail="Unsupported credential type"
        )

    async with httpx.AsyncClient(timeout=30) as client:

        response = await client.post(
            f"{n8n_url}/api/v1/credentials",
            headers=headers,
            json={
                "name": payload.name.strip(),
                "type": payload.type,
                "data": payload.data
            }
        )

        if response.status_code not in (200, 201):
            raise HTTPException(
                status_code=502,
                detail=response.text
            )

        return {
            "success": True,
            "credential": response.json()
        }
