export async function fetchRecentLeads() {
  const token = localStorage.getItem("accessToken");
  const response = await fetch("http://127.0.0.1:8000/api/leads/", { headers: { Authorization: `Bearer ${token}` } });

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  return response.json();
}

export async function fetchAllLeads() {
  const token = localStorage.getItem("accessToken");
  const response = await fetch("http://127.0.0.1:8000/api/leads/allLeads", { headers: { Authorization: `Bearer ${token}` } });

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  return response.json();
}

export async function fetchLeadStatuses() {
  const token = localStorage.getItem("accessToken");
  const response = await fetch("http://127.0.0.1:8000/api/leads/status/", { headers: { Authorization: `Bearer ${token}` } });

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  return response.json();
}

export async function fetchLeadSources() {
  const token = localStorage.getItem("accessToken");
  const response = await fetch("http://127.0.0.1:8000/api/leads/source/", { headers: { Authorization: `Bearer ${token}` } });

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  return response.json();
}

export async function updateLead(leadId, payload) {
  const token = localStorage.getItem("accessToken");
  const response = await fetch(`http://127.0.0.1:8000/api/leads/update/${leadId}`, { method: "PATCH", headers: { "content-type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(typeof data.detail === "string" ? data.detail : JSON.stringify(data.detail, null, 2));

    error.status = response.status;
    error.detail = data.detail;
    throw error;
  }
  return data;
}

export async function deleteLead(leadId) {
  const token = localStorage.getItem("accessToken");
  const response = await fetch(`http://127.0.0.1:8000/api/leads/delete/${leadId}`, { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.detail || "Something went wrong");
    error.status = response.status;
    error.detail = data.detail;
    throw error;
  }

  return data;
}

export async function bulkDeleteLeads(payload) {
  const token = localStorage.getItem("accessToken");
  const response = await fetch(`http://127.0.0.1:8000/api/leads/bulk-delete`, { method: "DELETE", headers: { "content-type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.detail || "Something went wrong");
    error.status = response.status;
    error.detail = data.detail;
    throw error;
  }

  return data;
}

export async function fetchLead(params) {
  const token = localStorage.getItem("accessToken");
  const searchParams = new URLSearchParams();
  if (params.lead_id != null) {
    searchParams.set("lead_id", params.lead_id);
  }
  searchParams.set("first_name", params.first_name);

  if (params.email) {
    searchParams.set("email", params.email);
  }
  if (params.phone) {
    searchParams.set("phone", params.phone);
  }
  const response = await fetch(`http://127.0.0.1:8000/api/leads/find?${searchParams.toString()}`, { headers: { Authorization: `Bearer ${token}` } });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  return data;
}

export async function addLead(payload) {
  const token = localStorage.getItem("accessToken");
  const response = await fetch(`http://127.0.0.1:8000/api/leads/add`, { method: "POST", headers: { "content-type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.detail || "Something went wrong");
    error.status = response.status;
    error.detail = data.detail;
    throw error;
  }
  return data;
}

export async function addRevenue(payload) {
  const token = localStorage.getItem("accessToken");
  const response = await fetch("http://127.0.0.1:8000/api/leads/revenue", { method: "POST", headers: { "content-type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
  const data = await response.json();

  if (!response.ok) {
    const error = new Error(data.detail || "Something went wrong");
    error.status = response.status;
    error.detail = data.detail;
    throw error;
  }

  return data;
}
