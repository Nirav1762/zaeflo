import json
from fastapi import Body, APIRouter, HTTPException
from typing import Any, Literal
from pydantic import BaseModel, Field

import os
import asyncio
import httpx

router = APIRouter(prefix="/automation", tags=["Automation"])
api_key = os.getenv("N8N_KEY")
n8n_url = os.getenv("N8N_URL")
n8n_email = os.getenv("N8N_EMAIL")
n8n_password = os.getenv("N8N_PASSWORD")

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
        "name": "Google Drive OAuth2 API",
        "type": "googleDriveOAuth2Api"
    },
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
    },
        {
        "name": "Slack OAuth2 API",
        "type": "slackOAuth2Api"
    }
]

class CreateCredentialRequest(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    type: str
    data: dict[str, Any]

class UpdateCredentialRequest(BaseModel):
    name: str | None = Field(default=None, min_length=1, max_length=255)
    data: dict[str, Any] | None = None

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

@router.patch("/credentials/{credential_id}")
async def updateCredential(
    credential_id: str,
    payload: UpdateCredentialRequest
):
    headers = getN8nHeaders()

    updateData = {}

    if payload.name is not None:
        if not payload.name.strip():
            raise HTTPException(
                status_code=400,
                detail="Credential name cannot be empty."
            )

        updateData["name"] = payload.name.strip()

    if payload.data:
        updateData["data"] = payload.data
        updateData["isPartialData"] = True

    if not updateData:
        raise HTTPException(
            status_code=400,
            detail="No credential updates provided."
        )

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:

            existingResponse = await client.get(
                f"{n8n_url.rstrip('/')}/api/v1/credentials/{credential_id}",
                headers=headers
            )

            if existingResponse.status_code != 200:
                raise HTTPException(
                    status_code=existingResponse.status_code,
                    detail=existingResponse.text
                )

            existingCredential = existingResponse.json()

            updateData["type"] = existingCredential["type"]

            response = await client.patch(
                f"{n8n_url.rstrip('/')}/api/v1/credentials/{credential_id}",
                headers=headers,
                json=updateData
            )

            if response.status_code not in (200, 201):
                raise HTTPException(
                    status_code=response.status_code,
                    detail=response.text
                )

            return {
                "message": "Credential updated successfully.",
                "credential": response.json()
            }

    except httpx.RequestError as error:
        raise HTTPException(
            status_code=502,
            detail=f"Failed to connect to n8n: {str(error)}"
        )

@router.get("/credentials/{credential_id}/oauth-url")
async def getOAuthUrl(credential_id: str):
    getN8nHeaders()

    if not n8n_email or not n8n_password:
        raise HTTPException(
            status_code=500,
            detail="N8N_EMAIL or N8N_PASSWORD missing"
        )

    try:
        async with httpx.AsyncClient(timeout=30) as client:

            login_response = await client.post(
                f"{n8n_url.rstrip('/')}/rest/login",
                json={
                    "emailOrLdapLoginId": n8n_email,
                    "password": n8n_password,
                },
            )

            if login_response.status_code != 200:
                raise HTTPException(
                    status_code=401,
                    detail="Failed to authenticate with n8n."
                )

            if not client.cookies:
                raise HTTPException(
                    status_code=401,
                    detail="n8n login did not return an authentication session."
                )

            response = await client.get(
                f"{n8n_url.rstrip('/')}/rest/oauth2-credential/auth",
                params={"id": credential_id},
            )

            if response.status_code != 200:
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"n8n OAuth authorization failed: {response.text}",
                )

            try:
                result = response.json()
            except ValueError:
                result = response.text.strip()

            if isinstance(result, dict):
                auth_url = result.get("authUrl") or result.get("data")
            else:
                auth_url = result

            if (
                not isinstance(auth_url, str)
                or not auth_url.startswith("https://")
            ):
                raise HTTPException(
                    status_code=502,
                    detail="Invalid OAuth URL returned by n8n."
                )

            return {"authUrl": auth_url}

    except httpx.RequestError as error:
        raise HTTPException(
            status_code=502,
            detail=f"Could not connect to n8n: {str(error)}"
        )
        
@router.delete("/credentials/{credential_id}")
async def deleteCredential(credential_id: str):
    headers = getN8nHeaders()

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.delete(
                f"{n8n_url.rstrip('/')}/api/v1/credentials/{credential_id}",
                headers=headers
            )

            if response.status_code not in (200, 204):
                raise HTTPException(
                    status_code=response.status_code,
                    detail=response.text
                )

            return {
                "success": True,
                "message": "Credential deleted successfully."
            }

    except httpx.RequestError as error:
        raise HTTPException(
            status_code=502,
            detail=f"Failed to connect to n8n: {str(error)}"
        )      

@router.delete("/credentials/{credential_id}/disconnect")
async def disconnectCredential(credential_id: str):

    if not n8n_email or not n8n_password:
        raise HTTPException(
            status_code=500,
            detail="N8N_EMAIL or N8N_PASSWORD missing"
        )

    try:
        async with httpx.AsyncClient(timeout=30) as client:

            loginResponse = await client.post(
                f"{n8n_url.rstrip('/')}/rest/login",
                json={
                    "emailOrLdapLoginId": n8n_email,
                    "password": n8n_password,
                }
            )

            if loginResponse.status_code != 200:
                raise HTTPException(
                    status_code=401,
                    detail="Failed to authenticate with n8n."
                )

            if not client.cookies:
                raise HTTPException(
                    status_code=401,
                    detail="n8n authentication session missing."
                )

            response = await client.delete(
                f"{n8n_url.rstrip('/')}/rest/credentials/{credential_id}/oauth-token"
            )

            if response.status_code not in (200, 204):
                raise HTTPException(
                    status_code=response.status_code,
                    detail=f"Failed to disconnect OAuth account: {response.text}"
                )

            return {
                "success": True,
                "message": "Account disconnected successfully."
            }

    except httpx.RequestError as error:
        raise HTTPException(
            status_code=502,
            detail=f"Could not connect to n8n: {str(error)}"
        )


# Data Tables
class AddColumnRequest(BaseModel):
    name: str = Field(min_length=1, max_length=255)
    type: Literal["string", "number", "boolean", "date"] = "string"

class AddRowRequest(BaseModel):
    data: dict[str, Any]

class UpdateRowRequest(BaseModel):
    data: dict[str, Any]
    
class DeleteTableRowsRequest(BaseModel):
    row_ids: list[int] = Field(min_length=1)

class RenameColumnRequest(BaseModel):
    name: str

@router.get("/data-tables")
async def getDataTables():

    if not api_key:
        raise HTTPException(500, "N8N_KEY missing")

    if not n8n_url:
        raise HTTPException(500, "N8N_URL missing")

    headers = {
        "X-N8N-API-KEY": api_key
    }

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.get(
            f"{n8n_url}/api/v1/data-tables",
            headers=headers
        )

        if response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail={
                    "n8n_status": response.status_code,
                    "message": response.text
                }
            )

        tables = response.json().get("data", [])

        async def fetch_rows(table):
            rows_response = await client.get(
                f"{n8n_url}/api/v1/data-tables/{table['id']}/rows",
                headers=headers,
                params={"limit": 100}
            )

            if rows_response.status_code != 200:
                return {
                    **table,
                    "rows": [],
                    "rowCount": 0,
                    "rowsError": rows_response.text
                }

            rows = rows_response.json().get("data", [])

            return {
                **table,
                "rows": rows,
                "rowCount": len(rows)
            }

        data_tables = await asyncio.gather(
            *[fetch_rows(table) for table in tables]
        )

        return {
            "data": data_tables
        }


    if not api_key:
        raise HTTPException(500, "N8N_KEY missing")

    if not n8n_url:
        raise HTTPException(500, "N8N_URL missing")

    async with httpx.AsyncClient(timeout=30) as client:

        response = await client.get(
            f"{n8n_url}/api/v1/data-tables/{table_id}/rows",
            headers={
                "X-N8N-API-KEY": api_key
            },
            params={
                "limit": 100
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
    
@router.post("/data-tables")
async def createDataTable(table: dict = Body(...)):

    if not api_key:
        raise HTTPException(500, "N8N_KEY missing")

    if not n8n_url:
        raise HTTPException(500, "N8N_URL missing")

    name = table.get("name")

    if not isinstance(name, str) or not name.strip():
        raise HTTPException(400, "Data Table name is required")

    name = name.strip()

    headers = {
        "X-N8N-API-KEY": api_key,
        "Content-Type": "application/json"
    }

    async with httpx.AsyncClient(timeout=30) as client:

        tables_response = await client.get(
            f"{n8n_url.rstrip('/')}/api/v1/data-tables",
            headers=headers
        )

        if tables_response.status_code != 200:
            raise HTTPException(
                status_code=502,
                detail={
                    "n8n_status": tables_response.status_code,
                    "message": tables_response.text
                }
            )

        existing_tables = tables_response.json().get("data", [])

        existing_names = {
            item.get("name", "").strip().casefold()
            for item in existing_tables
        }

        final_name = name
        counter = 1

        while final_name.casefold() in existing_names:
            final_name = f"{name} {counter}"
            counter += 1

        response = await client.post(
            f"{n8n_url.rstrip('/')}/api/v1/data-tables",
            headers=headers,
            json={
                "name": final_name,
                "columns": []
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
    
@router.put("/data-tables/rename/{table_id}")
async def renameDataTable(table_id: str, table: dict = Body(...)):

    if not api_key:
        raise HTTPException(500, "N8N_KEY missing")

    if not n8n_url:
        raise HTTPException(500, "N8N_URL missing")

    name = table.get("name")

    if not isinstance(name, str) or not name.strip():
        raise HTTPException(400, "Data Table name is required")

    async with httpx.AsyncClient(timeout=30) as client:

        response = await client.patch(
            f"{n8n_url}/api/v1/data-tables/{table_id}",
            headers={
                "X-N8N-API-KEY": api_key,
                "Content-Type": "application/json"
            },
            json={
                "name": name.strip()
            }
        )

        if response.status_code not in (200, 204):
            raise HTTPException(
                status_code=502,
                detail={
                    "n8n_status": response.status_code,
                    "message": response.text
                }
            )

        if response.status_code == 204:
            return {"success": True, "message": "Data Table renamed successfully"}

        return response.json()  

@router.delete("/data-tables/delete/{table_id}")
async def deleteDataTable(table_id: str):

    if not api_key:
        raise HTTPException(500, "N8N_KEY missing")

    if not n8n_url:
        raise HTTPException(500, "N8N_URL missing")

    async with httpx.AsyncClient(timeout=30) as client:

        response = await client.delete(
            f"{n8n_url}/api/v1/data-tables/{table_id}",
            headers={
                "X-N8N-API-KEY": api_key
            }
        )

        if response.status_code not in (200, 204):
            raise HTTPException(
                status_code=502,
                detail={
                    "n8n_status": response.status_code,
                    "message": response.text
                }
            )

        if response.status_code == 204:
            return {
                "success": True,
                "message": "Data Table deleted successfully"
            }

        return response.json()

async def n8n_data_table_request(
    method: str,
    endpoint: str,
    payload: dict | None = None,
    params: dict | None = None,
):
    headers = getN8nHeaders()

    if not n8n_url:
        raise HTTPException(
            status_code=500,
            detail="N8N_URL missing",
        )

    url = f"{n8n_url.rstrip('/')}/api/v1{endpoint}"

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            response = await client.request(
                method=method,
                url=url,
                headers=headers,
                json=payload,
                params=params,
            )

        if not response.is_success:
            try:
                error_data = response.json()
            except ValueError:
                error_data = response.text

            raise HTTPException(
                status_code=502,
                detail={
                    "n8n_status": response.status_code,
                    "message": error_data,
                },
            )

        if response.status_code == 204 or not response.content:
            return {"success": True}

        try:
            return response.json()
        except ValueError:
            return {"success": True, "message": response.text}

    except httpx.RequestError as error:
        raise HTTPException(
            status_code=502,
            detail=f"Could not connect to n8n: {str(error)}",
        )

@router.get("/data-tables/{table_id}/rows")
async def getDataTableRows(
    table_id: str,
    limit: int = 100,
    cursor: str | None = None,
):
    params = {
        "limit": limit,
    }

    if cursor:
        params["cursor"] = cursor

    return await n8n_data_table_request(
        method="GET",
        endpoint=f"/data-tables/{table_id}/rows",
        params=params,
    )

@router.post("/data-tables/{table_id}/columns")
async def addDataTableColumn(
    table_id: str,
    column: AddColumnRequest,
):
    column_name = column.name.strip()

    if not column_name:
        raise HTTPException(
            status_code=400,
            detail="Column name is required",
        )

    return await n8n_data_table_request(
        method="POST",
        endpoint=f"/data-tables/{table_id}/columns",
        payload={
            "name": column_name,
            "type": column.type,
        },
    )

@router.post("/data-tables/{table_id}/rows")
async def addDataTableRow(
    table_id: str,
    row: AddRowRequest,
):
    return await n8n_data_table_request(
        method="POST",
        endpoint=f"/data-tables/{table_id}/rows",
        payload={
            "data": [row.data],
            "returnType": "all",
        },
    )

@router.patch("/data-tables/{table_id}/rows/{row_id}")
async def updateDataTableRow(
    table_id: str,
    row_id: int,
    row: UpdateRowRequest,
):
    if not row.data:
        raise HTTPException(
            status_code=400,
            detail="No row data provided",
        )

    return await n8n_data_table_request(
        method="PATCH",
        endpoint=f"/data-tables/{table_id}/rows/update",
        payload={
            "filter": {
                "type": "and",
                "filters": [
                    {
                        "columnName": "id",
                        "condition": "eq",
                        "value": row_id,
                    }
                ],
            },
            "data": row.data,
            "returnData": True,
        },
    )
    
@router.delete("/data-tables/{table_id}/rows")
async def delete_data_table_rows(
    table_id: str,
    request: DeleteTableRowsRequest
):
    filters = {
        "type": "or",
        "filters": [
            {
                "columnName": "id",
                "condition": "eq",
                "value": row_id
            }
            for row_id in request.row_ids
        ]
    }

    try:
        result = await n8n_data_table_request(
        "DELETE",
        f"/data-tables/{table_id}/rows/delete",
        params={
            "filter": json.dumps(filters),
            "returnData": "true",
        },
    )

        return result
    except Exception as error:
        raise HTTPException(status_code=500, detail=str(error))
    
@router.patch("/data-tables/{table_id}/columns/{column_id}")
async def rename_data_table_column(
    table_id: str,
    column_id: str,
    payload: RenameColumnRequest
):
    if not api_key:
        raise HTTPException(500, "N8N_KEY missing")

    if not n8n_url:
        raise HTTPException(500, "N8N_URL missing")

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.patch(
            f"{n8n_url}/api/v1/data-tables/{table_id}/columns/{column_id}",
            headers={
                "X-N8N-API-KEY": api_key,
                "Content-Type": "application/json"
            },
            json={"name": payload.name}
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
    
@router.delete("/data-tables/{table_id}/columns/{column_id}")
async def delete_data_table_column(
    table_id: str,
    column_id: str
):
    if not api_key:
        raise HTTPException(500, "N8N_KEY missing")

    if not n8n_url:
        raise HTTPException(500, "N8N_URL missing")

    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.delete(
            f"{n8n_url}/api/v1/data-tables/{table_id}/columns/{column_id}",
            headers={
                "X-N8N-API-KEY": api_key
            }
        )

        if response.status_code not in (200, 204):
            raise HTTPException(
                status_code=502,
                detail={
                    "n8n_status": response.status_code,
                    "message": response.text
                }
            )

        return {
            "success": True,
            "message": "Data Table column deleted successfully"
        }
