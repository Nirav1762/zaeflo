import React from "react";
import { useState, useEffect } from "react";
import { useMatches } from "react-router-dom";

import { useQuery } from "@tanstack/react-query";
import { fetchDashboardData } from "@/api/leadData";

const Header = ({ toggleSidebar }) => {
  const [toggleDarkMode, setToggleDarkMode] = useState(false);
  const matches = useMatches();
  const currentMatch = matches[matches.length - 1];
  const title = currentMatch.handle?.title;

  const { data: dashboardData } = useQuery({
    queryKey: ["dashboardData"],
    queryFn: fetchDashboardData,
  });

  useEffect(() => {
    document.documentElement.classList.toggle("dark", toggleDarkMode);
  }, [toggleDarkMode]);

  if (!dashboardData) {
    return <div className="h-108">Loading</div>;
  }

  const now = new Date();
  const date = now.toLocaleDateString(`en-${dashboardData.isoCode}`, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const month = now.getMonth() + 1;
  const year = now.getFullYear();
  const currentQuarter = dashboardData.currentQuarter;

  const currentDate = `${date} — FY ${year}-${String(year + 1).slice(-2)} Q${currentQuarter}`;

  return (
    <div className={`flex items-center justify-between w-full transition-all duration-350 ease-in-out ${toggleSidebar ? "py-4" : "py-2.25"} px-5 relative`}>
      <div>
        <h2 className="text-[18px] font-bold text-primary leading-none mb-1.5">{title}</h2>
        <p className={`text-secondary text-[12px] leading-none mb-0.75 ${toggleSidebar ? "mb-1" : "mb-0.75"}`}>{dashboardData ? currentDate : ""}</p>
      </div>
      <div className="flex items-center gap-x-2">
        <button className="p-2.5 rounded-lg border border-component-border bg-component-bg flex items-center">
          <span className="material-symbols-outlined text-[15px]! text-secondary">notifications</span>
        </button>
        <button onClick={() => setToggleDarkMode(!toggleDarkMode)} className="p-2.5 rounded-lg border border-component-border bg-component-bg flex items-center">
          <span className="material-symbols-outlined dark-mode-icon hidden! dark:block!">sunny</span>
          <span className="material-symbols-outlined dark-mode-icon block! dark:hidden!">dark_mode</span>
        </button>
      </div>
      <div className="absolute bottom-0 left-0 w-full border-b border-component-border"></div>
    </div>
  );
};

export default Header;
