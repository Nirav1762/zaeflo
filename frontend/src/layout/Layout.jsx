import React from "react";
import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

const Layout = () => {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 720);
  const [sideBarOpen, setSideBarOpen] = useState(() => window.innerWidth > 720);

  useEffect(() => {
    if (sideBarOpen && isMobile) {
      document.body.classList.add("mobile-sidebar-open");
    } else {
      document.body.classList.remove("mobile-sidebar-open");
    }

    return () => {
      document.body.classList.remove("mobile-sidebar-open");
    };
  }, [sideBarOpen, isMobile]);

  window.addEventListener("resize", () => {
    if (window.innerWidth < 720) {
      setIsMobile(true);
      if (sideBarOpen) {
        setSideBarOpen(false);
      }
    } else {
      setIsMobile(false);
    }
  });

  window.addEventListener("click", () => {
    if (window.innerWidth < 720) {
      setSideBarOpen(false);
    }
  });
  return (
    <main>
      <div className="flex relative">
        <nav className={`${isMobile ? "fixed" : "sticky"} z-3 top-0 overflow-x-clip border-r border-component-border h-screen shrink-0 transition-all duration-300 ease-in-out"} ${sideBarOpen && !isMobile ? "w-55" : "w-14.5"}`}>
          <Sidebar setSideBarOpen={setSideBarOpen} sideBarOpen={sideBarOpen} isMobile={isMobile} />
        </nav>
        <div className={`flex flex-col grow relative min-w-0 ${isMobile ? "max-w-[calc(100vw-58px)] ml-14.5 h-screen" : ""}`}>
          <header className={`${isMobile ? "fixed w-[calc(100vw-58px)]" : "sticky"} top-0 bg-header-bg z-999`}>
            <Header sideBarOpen={sideBarOpen} isMobile={isMobile} />
          </header>
          <div className={`${isMobile ? "mt-14.5" : ""} py-5 px-6 h-full max-h-full max-md:px-4`}>
            <Outlet />
          </div>
        </div>
      </div>
    </main>
  );
};

export default Layout;
