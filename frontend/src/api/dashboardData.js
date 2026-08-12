export async function fetchDashboardData() {
  const response = await fetch("http://127.0.0.1:8000/api/dashboard-data/");

  if (!response.ok) {
    throw new Error(`HTTP error! Status: ${response.status}`);
  }

  return response.json();
}
