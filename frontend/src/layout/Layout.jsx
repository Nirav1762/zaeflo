import React from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";

const Layout = () => {
  return (
    <main>
      <div className="flex">
        <nav className="flex-none basis-55">
          <Sidebar />
        </nav>
        <div className="grow">
          <Outlet />
        </div>
      </div>
    </main>
  );
};

export default Layout;
