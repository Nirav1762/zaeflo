const API_URL = "http://localhost:8000";

// Workflows
export async function fetchWorkflows() {
  const response = await fetch(`${API_URL}/automation/workflows`);
  const data = await response.json();
  const workflows = data.data;

  if (!response.ok) {
    throw new Error(JSON.stringify(error.detail));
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
    throw new Error(data.detail || "Failed to create workflow");
  }

  return data;
}

export async function fetchSummary() {
  const response = await fetch(`${API_URL}/automation/insights/summary`);
  const insights = await response.json();

  if (!response.ok) {
    throw new Error(JSON.stringify(error.detail));
  }

  return insights;
}

export async function fetchRenameWorkflow(workflowId, name) {
  const response = await fetch(`${API_URL}/automation/workflows/rename/${workflowId}`, {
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
    const response = await fetch(`${API_URL}/automation/workflows/delete/${workflowId}`, {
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
    const response = await fetch(`${API_URL}/automation/workflows/publish/${workflowId}`, {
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
    const response = await fetch(`${API_URL}/automation/workflows/unpublish/${workflowId}`, {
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
    throw new Error(data.detail?.message || JSON.stringify(data.detail) || "Failed to fetch integrations");
  }

  return data.integrations || [];
}

export async function fetchCredentialTypes() {
  const response = await fetch(`${API_URL}/automation/integrations/credential-types`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail?.message || (typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail)) || "Failed to fetch credential types");
  }

  return data;
}

export async function fetchCredentialSchema(type) {
  const response = await fetch(`${API_URL}/automation/integrations/credential-schema/${encodeURIComponent(type)}`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail?.message || (typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail)) || "Failed to fetch credential schema");
  }

  return data.schema;
}

export async function createCredential(payload) {
  const response = await fetch(`${API_URL}/automation/credentials`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail?.message || (typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail)) || "Failed to create credential");
  }

  return data;
}

export async function updateCredential(id, payload) {
  const response = await fetch(`${API_URL}/automation/credentials/${encodeURIComponent(id)}`, {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail || data));
  }

  return data;
}

export async function getGoogleOAuthUrl(credentialId) {
  const response = await fetch(`${API_URL}/automation/credentials/${credentialId}/oauth-url`);

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to start Google authorization.");
  }

  return data.authUrl;
}

export async function deleteCredential(id) {
  const response = await fetch(`${API_URL}/automation/credentials/${encodeURIComponent(id)}`, {
    method: "DELETE",
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail?.message || (typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail)) || "Failed to delete credential.");
  }

  return data;
}

export async function disconnectCredential(id) {
  const response = await fetch(`${API_URL}/automation/credentials/${encodeURIComponent(id)}/disconnect`, {
    method: "DELETE",
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.detail?.message || (typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail || data)) || "Failed to disconnect credential.");
  }

  return data;
}
