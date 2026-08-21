export async function fetchRecentLeads() {
  const response = await fetch("http://127.0.0.1:8000/api/leads/");

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  return response.json();
}

export async function fetchLeadStatuses() {
  const response = await fetch("http://127.0.0.1:8000/api/leads/status/");

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  return response.json();
}

export async function fetchLeadSources() {
  const response = await fetch("http://127.0.0.1:8000/api/leads/source/");

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  return response.json();
}

export async function updateLead(leadId, payload) {
  const response = await fetch(`http://127.0.0.1:8000/api/leads/update/${leadId}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
  const data = await response.json();
  if (!response.ok) {
    throw {
      status: response.status,
      detail: data.detail,
    };
  }

  return data;
}

export async function deleteLead(leadId) {
  const response = await fetch(`http://127.0.0.1:8000/api/leads/delete/${leadId}`, { method: "DELETE" });
  if (!response.ok) {
    throw new Error("Failed to delete lead");
  }

  return response.json();
}

export async function fetchLead(params) {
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
  const response = await fetch(`http://127.0.0.1:8000/api/leads/find?${searchParams.toString()}`);
  const data = await response.json();

  if (!response.ok) {
    throw new Error("Something went wrong on the server");
  }

  return data;
}

export async function addLead(payload) {
  const response = await fetch(`http://127.0.0.1:8000/api/leads/add`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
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
  const response = await fetch("http://127.0.0.1:8000/api/leads/revenue", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
  if (!response.ok) {
    console.log("api messed up");
  }
  return response.json();
}
