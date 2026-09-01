import React from "react";
import { useState, useEffect } from "react";
import { useMatches } from "react-router-dom";

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { fetchDashboardData } from "@/api/dashboardData";
import { fetchUser, updateUser } from "@/api/userDetails";

import { DropdownMenu, DropdownMenuContent, DropdownMenuGroup, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/shadcn/dropdown-menu";

const Header = ({ toggleSidebar }) => {
  const matches = useMatches();
  const currentMatch = matches[matches.length - 1];
  const title = currentMatch.handle?.title;

  const { data: dashboardData } = useQuery({ queryKey: ["dashboardData"], queryFn: fetchDashboardData });
  const { data: userDetail } = useQuery({ queryKey: ["userDetails"], queryFn: fetchUser });
  const [toggleDarkMode, setToggleDarkMode] = useState(null);

  const queryClient = useQueryClient();

  async function updateUserTheme(theme) {
    const payload = {
      user_theme: theme ?? null,
    };
    try {
      await updateUser(payload);
      await queryClient.invalidateQueries({ queryKey: ["userDetails"] });
    } catch (error) {
      console.error(error);
    }
  }

  useEffect(() => {
    if (!userDetail || toggleDarkMode !== null) return;

    setToggleDarkMode(userDetail.theme === "dark");
  }, [userDetail, toggleDarkMode]);

  useEffect(() => {
    if (!userDetail || toggleDarkMode === null) return;

    if (toggleDarkMode) {
      document.documentElement.classList.add("dark");
      updateUserTheme("dark");
    } else {
      document.documentElement.classList.remove("dark");
      updateUserTheme(null);
    }
  }, [toggleDarkMode]);

  const initials = `${userDetail?.first_name?.[0] ?? ""}${userDetail?.last_name?.[0] ?? ""}`.toUpperCase();

  const now = new Date();
  const date = now.toLocaleDateString(`en-${dashboardData ? dashboardData.isoCode : "US"}`, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  const year = now.getFullYear();
  const currentQuarter = dashboardData?.currentQuarter;

  const currentDate = `${date} — FY ${year}-${String(year + 1).slice(-2)} Q${dashboardData ? currentQuarter : ""}`;

  return (
    <div className={`flex items-center justify-between w-full transition-all duration-350 ease-in-out ${toggleSidebar ? "py-4" : "py-2.25"} px-5 relative`}>
      <div>
        <h2 className="text-[18px] font-bold text-primary leading-none mb-1.5">{title}</h2>
        {dashboardData && <p className={`text-secondary text-[12px] leading-none mb-0.75 ${toggleSidebar ? "mb-1" : "mb-0.75"}`}>{currentDate}</p>}
      </div>
      <div className="flex items-center gap-x-2">
        <button className="p-2.5 rounded-lg border border-component-border bg-popover/50 flex items-center">
          <span className="material-symbols-outlined text-[15px]! text-secondary">notifications</span>
        </button>
        <button onClick={() => setToggleDarkMode(!toggleDarkMode)} className="p-2.5 rounded-lg border border-component-border bg-popover/50 flex items-center">
          <span className="material-symbols-outlined dark-mode-icon hidden! dark:block!">sunny</span>
          <span className="material-symbols-outlined dark-mode-icon block! dark:hidden!">dark_mode</span>
        </button>
        <DropdownMenu>
          <DropdownMenuTrigger className={`bg-purple-bg ${userDetail?.last_name ? "px-2.25 tracking-[0.5px]" : "px-3.25 tracking-[1.7px]"}  py-2 text-[13px]! leading-[1.62]! text-theme-purple! rounded-lg font-bold!`}>{initials}</DropdownMenuTrigger>
          <DropdownMenuContent className={`${toggleSidebar ? "mt-3.5" : "mt-1.75"}`}>
            <DropdownMenuGroup>
              <DropdownMenuLabel>My Account</DropdownMenuLabel>
              <DropdownMenuItem className="cursor-pointer">Profile</DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer">Settings</DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer">Team</DropdownMenuItem>
            </DropdownMenuGroup>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              <DropdownMenuItem className="cursor-pointer">Help & Support</DropdownMenuItem>
              <DropdownMenuItem className="cursor-pointer" variant="destructive">
                Log Out
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="absolute bottom-0 left-0 w-full border-b border-component-border"></div>
    </div>
  );
};

export default Header;
