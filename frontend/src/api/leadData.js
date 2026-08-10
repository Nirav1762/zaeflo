export async function fetchLeads() {
  const response = await fetch("http://127.0.0.1:8000/api/leads/");

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  return response.json();
}

export async function fetchLeadStatuses() {
  const response = await fetch("http://127.0.0.1:8000/api/lead-statuses/");

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  return response.json();
}

export async function fetchLeadSources() {
  const response = await fetch("http://127.0.0.1:8000/api/lead-sources/");

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  return response.json();
}

export async function fetchDashboardData() {
  const response = await fetch("http://127.0.0.1:8000/api/dashboard-data/");

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  return response.json();
}
