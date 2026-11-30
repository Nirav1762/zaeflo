import React from "react";
import { sidebarLinks } from "../data/sidebarLinks";
import { NavLink } from "react-router-dom";
import { SidebarOpen } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "./shadcn/tooltip";

const Sidebar = ({ sideBarOpen, setSideBarOpen, isMobile }) => {
  return (
    <>
      <div className="flex flex-col h-full bg-sidebar-bg relative">
        <div className={`relative transition-all duration-300 ease-in-out ${sideBarOpen && !isMobile ? "p-5" : "p-3.25"} ${sideBarOpen && isMobile ? "z-99999" : ""}`}>
          {!isMobile ? (
            <div className="flex gap-x-2.5 items-center">
              <img src="/zaeflo-logo.svg" alt="Zaeflo Logo" className="w-8 block dark:hidden" />
              <img src="/zaeflo-logo-dark.svg" alt="Zaeflo Logo" className="w-8 hidden dark:block" />
              <h1 className={`font-bold text-primary text-[30px] leading-0 ${sideBarOpen ? "" : "hidden"}`}>Zaeflo</h1>
            </div>
          ) : (
            <button
              onClick={(e) => {
                e.stopPropagation(), setSideBarOpen(!sideBarOpen);
              }}
              className="flex items-center justify-center pb-px"
            >
              {sideBarOpen ? <span className="material-symbols-outlined text-primary text-[30px]!">close</span> : <span className="material-symbols-outlined text-primary text-[30px]!">menu</span>}
            </button>
          )}

          <div className={`absolute left-0 ${sideBarOpen && isMobile ? "-bottom-px" : "bottom-0"} w-full border-b border-component-border`}></div>
        </div>

        {!isMobile && (
          <>
            <div className="px-2.5 py-4 grow relative">
              <nav>
                <ul>
                  {sidebarLinks.map((link) => (
                    <li key={link.id} className="not-last:mb-1">
                      {sideBarOpen ? (
                        <NavLink to={link.linkTo} className={({ isActive }) => `transition-all duration-300 ease-in-out p-2 flex items-center gap-x-2.5 rounded-lg ${isActive ? "bg-violet-bg *:text-white! *:font-semibold" : "bg-none *:text-primary! hover:bg-hover-bg"}`}>
                          <span className="material-symbols-outlined">{link.icon}</span>
                          <span className="text-sm leading-none">{link.text}</span>
                        </NavLink>
                      ) : (
                        <Tooltip>
                          <TooltipTrigger aschild>
                            <NavLink to={link.linkTo} className={({ isActive }) => `transition-all duration-300 ease-in-out p-2 flex items-center justify-center rounded-lg ${isActive ? "bg-violet-bg *:text-white! *:font-semibold" : "bg-none *:text-primary! hover:bg-hover-bg"}`}>
                              <span className="material-symbols-outlined">{link.icon}</span>
                            </NavLink>
                          </TooltipTrigger>
                          <TooltipContent side="right" sideOffset={8}>
                            {link.text}
                          </TooltipContent>
                        </Tooltip>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
            <button onClick={() => setSideBarOpen(!sideBarOpen)} className={`py-5 px-3 flex items-center gap-x-1.75 text-start relative`}>
              <span className={`material-symbols-outlined text-primary text-[12px]! transition-all duration-300 ease-in-out ${sideBarOpen ? "translate-x-0" : "rotate-180 translate-x-2.5"}`}>arrow_back_ios_new</span>
              <span className={`text-[10px] text-primary leading-none ${sideBarOpen ? "" : "hidden"}`}>Collapse</span>
              <div className="absolute left-0 top-0 w-full border-t border-component-border"></div>
            </button>
          </>
        )}

        {isMobile && (
          <>
            <div onClick={(e) => e.stopPropagation()} className={`fixed overflow-y-auto top-14.5 flex flex-col justify-between left-0 bg-sidebar-bg ${sideBarOpen ? "w-80" : "w-14.5"} h-[calc(100dvh-57px)] z-999`}>
              <div className="px-2.5 py-4 relative">
                <nav>
                  <ul>
                    {sidebarLinks.map((link) => (
                      <li key={link.id} className="not-last:mb-1">
                        <NavLink to={link.linkTo} onClick={() => setSideBarOpen(false)} className={({ isActive }) => `transition-all duration-300 ease-in-out ${sideBarOpen ? "p-2" : "p-1.75"} flex items-center gap-x-2.5 rounded-lg ${isActive ? "bg-violet-bg *:text-white! *:font-semibold" : "bg-none *:text-primary! hover:bg-hover-bg"}`}>
                          <span className="material-symbols-outlined">{link.icon}</span>
                          <span className={`text-sm leading-none ${sideBarOpen ? "" : "hidden"}`}>{link.text}</span>
                        </NavLink>
                      </li>
                    ))}
                    <li></li>
                  </ul>
                </nav>
              </div>
              <div>
                {sideBarOpen && (
                  <div className="flex justify-center gap-x-2.5 mb-5 items-center">
                    <img src="/zaeflo-logo.svg" alt="Zaeflo Logo" className="w-8 block dark:hidden" />
                    <img src="/zaeflo-logo-dark.svg" alt="Zaeflo Logo" className="w-8 hidden dark:block" />
                    <h1 className={`font-bold text-primary text-[30px] leading-0`}>Zaeflo</h1>
                  </div>
                )}
              </div>
            </div>

            {sideBarOpen && isMobile && <div className="fixed top-14.5 left-0 z-99 transition-all duration-300 ease-in-out w-screen h-[calc(100dvh-57px)] backdrop-blur-xs"></div>}
          </>
        )}
      </div>
    </>
  );
};

export default Sidebar;
