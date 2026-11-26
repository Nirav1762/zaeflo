const backend_url = "http://127.0.0.1:8000";

export async function fetchDashboardData() {
  const token = localStorage.getItem("accessToken");
  const response = await fetch(`${backend_url}/api/dashboard-data/`, { headers: { Authorization: `Bearer ${token}` } });

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  return response.json();
}
