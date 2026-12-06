import { createBrowserRouter, redirect } from "react-router-dom";

import Dashboard from "../../pages/dashboard/Dashboard";
import Layout from "../../layout/Layout";
import AuthLayout from "../../layout/AuthLayout";
import Signin from "../../pages/auth/Signin";
import { verifyUser } from "@/api/userDetails";
import Leads from "@/pages/leads/Leads";
import Pipeline from "../../pages/pipeline/Pipeline";
import Automation from "../../pages/automation/Automation";
import ComingSoon from "../../components/ComingSoon";
import Table from "../../components/Table";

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
    HydrateFallback: () => <div></div>,
    loader: () => redirect(localStorage.getItem("accessToken") ? "/dashboard" : "/sign-in"),
  },
  {
    element: <AuthLayout />,
    HydrateFallback: () => <div></div>,
    children: [{ path: "/sign-in", element: <Signin /> }],
  },
  {
    element: <Layout />,
    loader: checkAuth,
    HydrateFallback: () => <div></div>,
    children: [
      { path: "/dashboard", element: <Dashboard />, handle: { title: "Dashboard" } },
      { path: "/leads", element: <Leads />, handle: { title: "Leads" } },
      { path: "/pipeline", element: <Pipeline />, handle: { title: "Pipeline" } },
      { path: "/automation", element: <Automation />, handle: { title: "Automation" } },
      { path: "/invoicing", element: <ComingSoon />, handle: { title: "Invoicing" } },
      { path: "/settings", element: <ComingSoon />, handle: { title: "Settings" } },
      { path: "/profile", element: <ComingSoon />, handle: { title: "Profile" } },
      { path: "/team", element: <ComingSoon />, handle: { title: "Team" } },
      { path: "/help&support", element: <ComingSoon />, handle: { title: "Help & Support" } },
      { path: "/automation/data-table/:tableId/:tableName", element: <Table />, handle: { title: ({ params }) => decodeURIComponent(params.tableName) } },
    ],
  },
]);
