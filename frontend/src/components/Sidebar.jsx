import React from "react";
import { sidebarLinks } from "../data/sidebarLinks";
import { NavLink } from "react-router-dom";

const Sidebar = ({ toggleSidebar, setToggleSidebar }) => {
  return (
    <div className="flex flex-col h-full bg-sidebar-bg">
      <div className={`relative transition-all duration-300 ease-in-out ${toggleSidebar ? "p-5" : "p-3.25"}`}>
        <div className="flex gap-x-2.5 items-center">
          <img src="/zaeflo-logo.svg" alt="Zaeflo Logo" className="w-8 block dark:hidden" />
          <img src="/zaeflo-logo-dark.svg" alt="Zaeflo Logo" className="w-8 hidden dark:block" />
          <h1 className={`font-bold text-primary text-[30px] leading-0 ${toggleSidebar ? "" : "hidden"}`}>Zaeflo</h1>
        </div>
        <div className="absolute left-0 bottom-0 w-full border-b border-component-border"></div>
      </div>
      <div className="px-2.5 py-4 grow relative">
        <nav>
          <ul>
            {sidebarLinks.map((link) => (
              <li key={link.id} className="not-last:mb-1">
                <NavLink to={link.linkTo} className={({ isActive }) => `transition-all duration-300 ease-in-out ${toggleSidebar ? "p-2" : "p-1.75"} flex items-center gap-x-2.5 rounded-lg ${isActive ? "bg-violet-bg *:text-white! *:font-semibold" : "bg-none *:text-primary! hover:bg-hover-bg"}`}>
                  <span className="material-symbols-outlined">{link.icon}</span>
                  <span className={`text-sm leading-none ${toggleSidebar ? "" : "hidden"}`}>{link.text}</span>
                </NavLink>
              </li>
            ))}
            <li></li>
          </ul>
        </nav>
      </div>
      <button onClick={() => setToggleSidebar(!toggleSidebar)} className={`py-5 px-3 flex items-center gap-x-1.75 text-start relative`}>
        <span className={`material-symbols-outlined text-primary text-[12px]! transition-all duration-300 ease-in-out ${toggleSidebar ? "translate-x-0" : "rotate-180 translate-x-2.5"}`}>arrow_back_ios_new</span>
        <span className={`text-[10px] text-primary leading-none ${toggleSidebar ? "" : "hidden"}`}>Collapse</span>
        <div className="absolute left-0 top-0 w-full border-t border-component-border"></div>
      </button>
    </div>
  );
};

export default Sidebar;
