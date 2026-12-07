const API_URL = "http://localhost:8000";

// Workflows
export async function fetchWorkflows() {
  const response = await fetch(`${API_URL}/automation/workflows`);
  const data = await response.json();
  const workflows = data.data;

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return workflows;
}

export async function fetchCreateWorkflow() {
  const response = await fetch(`${API_URL}/automation/workflows`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      nodes: [],
      connections: {},
      settings: {},
    }),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(await response.text());
  }

  return data;
}

export async function fetchSummary() {
  const response = await fetch(`${API_URL}/automation/insights/summary`);
  const insights = await response.json();

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return insights;
}

export async function fetchRenameWorkflow(workflowId, name) {
  const response = await fetch(`${API_URL}/automation/workflows/rename/${encodeURIComponent(workflowId)}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name }),
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return response.json();
}

export async function fetchDuplicateWorkflow(workflow) {
  try {
    const response = await fetch(`${API_URL}/automation/workflows/duplicate`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(workflow),
    });

    if (!response.ok) {
      throw new Error(await response.text());
    }
  } catch (error) {
    throw error;
  }
}

export async function fetchDeleteWorkflow(workflowId) {
  try {
    const response = await fetch(`${API_URL}/automation/workflows/delete/${encodeURIComponent(workflowId)}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) {
      throw new Error(await response.text());
    }
  } catch (error) {
    throw error;
  }
}

export async function fetchPublishWorkflow(workflowId) {
  try {
    const response = await fetch(`${API_URL}/automation/workflows/publish/${encodeURIComponent(workflowId)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) {
      throw new Error(await response.text());
    }
  } catch (error) {
    throw error;
  }
}

export async function fetchUnpublishWorkflow(workflowId) {
  try {
    const response = await fetch(`${API_URL}/automation/workflows/unpublish/${encodeURIComponent(workflowId)}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
    });
    if (!response.ok) {
      throw new Error(await response.text());
    }
  } catch (error) {
    throw error;
  }
}

// Integrations
export async function fetchIntegrations() {
  const response = await fetch(`${API_URL}/automation/integrations`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return data.integrations || [];
}

export async function fetchCredentialTypes() {
  const response = await fetch(`${API_URL}/automation/integrations/credential-types`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return data;
}

export async function fetchCredentialSchema(type) {
  const response = await fetch(`${API_URL}/automation/integrations/credential-schema/${encodeURIComponent(type)}`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return data.schema;
}

export async function fetchCreateCredential(payload) {
  const response = await fetch(`${API_URL}/automation/credentials`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return data;
}

export async function fetchUpdateCredential(id, payload) {
  const response = await fetch(`${API_URL}/automation/credentials/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return data;
}

export async function fetchOAuthUrl(credentialId) {
  const response = await fetch(`${API_URL}/automation/credentials/${encodeURIComponent(credentialId)}/oauth-url`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to generate OAuth URL");
  }

  return data.authUrl;
}

export async function fetchDeleteCredential(id) {
  const response = await fetch(`${API_URL}/automation/credentials/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return data;
}

export async function fetchDisconnectCredential(id) {
  const response = await fetch(`${API_URL}/automation/credentials/${encodeURIComponent(id)}/disconnect`, {
    method: "DELETE",
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(await response.text());
  }

  return data;
}

// Data Tables

// Data Tables
export async function fetchDataTables() {
  const response = await fetch(`${API_URL}/automation/data-tables`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail?.message || "Failed to fetch data tables");
  }

  return data.data || [];
}

export async function fetchCreateTable(name) {
  const response = await fetch(`${API_URL}/automation/data-tables`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name }),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to create data table");
  }

  return data;
}

export async function fetchRenameTable(tableId, name) {
  const response = await fetch(`${API_URL}/automation/data-tables/rename/${encodeURIComponent(tableId)}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name }),
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  if (response.status === 204) {
    return { success: true };
  }

  return response.json();
}

export async function fetchDeleteTable(tableId) {
  const response = await fetch(`${API_URL}/automation/data-tables/delete/${encodeURIComponent(tableId)}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error(await response.text());
  }

  if (response.status === 204) {
    return { success: true };
  }

  return response.json();
}

async function handleDataTableResponse(response, fallbackMessage) {
  const text = await response.text();

  let result = {};

  try {
    result = text ? JSON.parse(text) : {};
  } catch {
    result = { detail: text };
  }

  if (!response.ok) {
    const detail = result.detail;

    throw new Error(typeof detail === "string" ? detail : detail?.message || result.message || fallbackMessage);
  }

  return result;
}

export async function fetchDataTableRows(tableId) {
  const allRows = [];
  let cursor = null;

  do {
    const params = new URLSearchParams({ limit: "250" });

    if (cursor) {
      params.set("cursor", cursor);
    }

    const response = await fetch(`${API_URL}/automation/data-tables/${encodeURIComponent(tableId)}/rows?${params.toString()}`);

    const result = await handleDataTableResponse(response, "Failed to fetch table rows");

    const pageRows = Array.isArray(result) ? result : result.data || result.rows || [];

    allRows.push(...pageRows);
    cursor = result.nextCursor || null;
  } while (cursor);

  return allRows;
}

export async function fetchAddTableColumn(tableId, column) {
  const response = await fetch(`${API_URL}/automation/data-tables/${encodeURIComponent(tableId)}/columns`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      name: column.name,
      type: column.type,
    }),
  });

  return handleDataTableResponse(response, "Failed to add column");
}

export async function fetchAddTableRow(tableId, row) {
  const response = await fetch(`${API_URL}/automation/data-tables/${encodeURIComponent(tableId)}/rows`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      data: row,
    }),
  });

  return handleDataTableResponse(response, "Failed to add row");
}

export async function fetchUpdateTableRow(tableId, rowId, data) {
  const response = await fetch(`${API_URL}/automation/data-tables/${encodeURIComponent(tableId)}/rows/${encodeURIComponent(rowId)}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      data,
    }),
  });

  return handleDataTableResponse(response, "Failed to update row");
}

export async function fetchDeleteTableRows(tableId, rowIds) {
  const response = await fetch(`${API_URL}/automation/data-tables/${encodeURIComponent(tableId)}/rows`, {
    method: "DELETE",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ row_ids: rowIds }),
  });

  return handleDataTableResponse(response, "Failed to delete table rows");
}

export async function fetchRenameTableColumn(tableId, columnId, name) {
  const response = await fetch(`${API_URL}/automation/data-tables/${encodeURIComponent(tableId)}/columns/${encodeURIComponent(columnId)}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ name }),
  });

  return handleDataTableResponse(response, "Failed to rename table column");
}

export async function fetchDeleteTableColumn(tableId, columnId) {
  const response = await fetch(`${API_URL}/automation/data-tables/${encodeURIComponent(tableId)}/columns/${encodeURIComponent(columnId)}`, {
    method: "DELETE",
  });

  return handleDataTableResponse(response, "Failed to delete table column");
}
