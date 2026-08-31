import { createBrowserRouter, redirect } from "react-router-dom";

import Dashboard from "../../pages/dashboard/Dashboard";
import Layout from "../../layout/Layout";
import AuthLayout from "../../layout/AuthLayout";
import Signin from "../../pages/auth/Signin";
import { verifyUser } from "@/api/verifyUser";

async function checkAuth() {
  const valid = await verifyUser();
  if (!valid) {
    localStorage.removeItem("accessToken");
    throw redirect("/sign-in");
  }

  return null;
}

export const router = createBrowserRouter([
  {
    path: "/",
    loader: () => redirect("/sign-in"),
  },
  {
    element: <AuthLayout />,
    children: [{ path: "/sign-in", element: <Signin /> }],
  },
  {
    element: <Layout />,
    loader: checkAuth,
    children: [{ path: "/dashboard", element: <Dashboard />, handle: { title: "Dashboard" } }],
  },
]);
