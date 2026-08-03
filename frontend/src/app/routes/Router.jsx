import { createBrowserRouter } from "react-router-dom";

import Dashboard from "../../pages/dashboard/Dashboard";
import Layout from "../../layout/Layout";

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [{ path: "/dashboard", element: <Dashboard />, handle: { title: "Dashboard" } }],
  },
]);
