import React from "react";
import { useState, useEffect } from "react";
import { Outlet } from "react-router-dom";
const AuthLayout = () => {
  const [toggleDarkMode, setToggleDarkMode] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", toggleDarkMode);
  }, [toggleDarkMode]);

  return (
    <div className="flex flex-col w-screen h-screen overflow-auto relative">
      <header className="flex items-center justify-between gap-x-5 sticky top-0 bg-body-bg z-999 p-4">
        <div className="flex gap-x-2.5 justify-center items-center px-2">
          <img src="/zaeflo-logo.svg" alt="Zaeflo Logo" className="w-8 block dark:hidden" />
          <img src="/zaeflo-logo-dark.svg" alt="Zaeflo Logo" className="w-8 hidden dark:block" />
          <h1 className="text-primary font-bold text-[26px] leading-normal">Zaelo</h1>
        </div>
        <button onClick={() => setToggleDarkMode(!toggleDarkMode)} className="p-2.5 ml-auto rounded-lg border border-component-border bg-popover/50 flex items-center">
          <span className="material-symbols-outlined dark-mode-icon hidden! dark:block!">sunny</span>
          <span className="material-symbols-outlined dark-mode-icon block! dark:hidden!">dark_mode</span>
        </button>
      </header>
      <Outlet />
    </div>
  );
};

export default AuthLayout;
