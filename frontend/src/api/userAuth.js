export async function userSignIn(payload) {
  const response = await fetch("http://127.0.0.1:8000/user/sign-in/", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(payload) });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(data.detail || "Something went wrong");
    error.status = response.status;
    error.detail = data.detail;
    throw error;
  }
  return data;
}
