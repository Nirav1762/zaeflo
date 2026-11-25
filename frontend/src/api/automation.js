const API_URL = "http://localhost:8000";

export const getWorkflows = async () => {
  const response = await fetch(`${API_URL}/automation/`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(JSON.stringify(error.detail));
  }

  return await response.json();
};
