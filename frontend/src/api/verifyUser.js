export async function verifyUser() {
  const token = localStorage.getItem("accessToken");

  console.log("TOKEN:", token);

  if (!token) {
    return false;
  }

  const response = await fetch("http://127.0.0.1:8000/api/verify-user/", {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });

  console.log("VERIFY STATUS:", response.status);

  return response.ok;
}
