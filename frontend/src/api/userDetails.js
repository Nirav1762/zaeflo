const backend_url = "http://127.0.0.1:8000";

export async function userSignIn(payload) {
  const response = await fetch(`${backend_url}/api/user/sign-in/`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.detail || "Something went wrong");
    error.status = response.status;
    error.detail = data.detail;
    throw error;
  }
  return data;
}

export async function verifyUser() {
  const token = localStorage.getItem("accessToken");
  if (!token) {
    return false;
  }

  const response = await fetch(`${backend_url}/api/user/verify-user/`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
  return response.ok;
}

export async function fetchUser() {
  const token = localStorage.getItem("accessToken");
  const response = await fetch(`${backend_url}/api/user/`, { headers: { Authorization: `Bearer ${token}` } });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.detail || "Something went wrong");
    error.status = response.status;
    error.detail = data.detail;
    throw error;
  }

  return data;
}

export async function updateUser(payload) {
  const token = localStorage.getItem("accessToken");
  if (!token) {
    throw new Error("Not authenticated");
  }
  const response = await fetch(`${backend_url}/api/user/update-user/`, { method: "POST", headers: { "content-type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify(payload) });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.detail || "Something went wrong");
    error.status = response.status;
    error.detail = data.detail;
    throw error;
  }

  return data;
}
