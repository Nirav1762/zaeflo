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
  if (!response.ok) {
    throw new Error("Failed to update lead");
  }

  return response.json();
}

export async function deleteLead(leadId) {
  const response = await fetch(`http://127.0.0.1:8000/api/leads/delete/${leadId}`, { method: "DELETE" });
  if (!response.ok) {
    throw new Error("Failed to delete lead");
  }

  return response.json();
}

export async function findLead(firstName, email, phone) {
  const params = new URLSearchParams({
    firstName,
    ...(email && { email }),
    ...(phone && { phone }),
  });
  const response = await fetch(`http://127.0.0.1:8000/api/leads/find?${params}`);
  if (!response.ok) {
    return null;
  }

  return response.json();
}
