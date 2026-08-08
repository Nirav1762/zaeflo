import React from "react";
import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

const Layout = () => {
  const [toggleSidebar, setToggleSidebar] = useState(true);
  return (
    <main>
      <div className="flex relative">
        <nav className={`sticky top-0 overflow-x-hidden border-r border-component-border h-screen transition-all duration-300 ease-in-out ${toggleSidebar ? "w-55" : "w-14.5"}`}>
          <Sidebar setToggleSidebar={setToggleSidebar} toggleSidebar={toggleSidebar} />
        </nav>
        <div className="grow relative">
          <header className="sticky top-0 bg-header-bg z-999">
            <Header toggleSidebar={toggleSidebar} />
          </header>
          <Outlet />
        </div>
      </div>
    </main>
  );
};

export default Layout;
