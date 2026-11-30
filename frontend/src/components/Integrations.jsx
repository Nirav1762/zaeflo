import React from "react";
import { useQueryClient, useQuery } from "@tanstack/react-query";

import { getCredentialIcon } from "../data/appIcons";
import { fetchIntegrations } from "../api/automation";

const Integrations = () => {
  const { data: integrations = [], isLoading: integrationsLoading, isError: integrationsError } = useQuery({ queryKey: ["integrations"], queryFn: fetchIntegrations });
  function timeAgo(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();

    const seconds = Math.floor((now - date) / 1000);
    if (seconds < 60) {
      return `${seconds}s ago`;
    }

    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) {
      return `${minutes} min${minutes !== 1 ? "s" : ""} ago`;
    }

    const hours = Math.floor(minutes / 60);
    if (hours < 24) {
      return `${hours} hour${hours !== 1 ? "s" : ""} ago`;
    }

    const days = Math.floor(hours / 24);
    if (days < 7) {
      return `${days} day${days !== 1 ? "s" : ""} ago`;
    }

    const weeks = Math.floor(days / 7);
    if (weeks < 4) {
      return `${weeks} week${weeks !== 1 ? "s" : ""} ago`;
    }

    const months = Math.floor(days / 30);
    if (months < 12) {
      return `${months} month${months !== 1 ? "s" : ""} ago`;
    }

    const years = Math.floor(days / 365);
    return `${years} year${years !== 1 ? "s" : ""} ago`;
  }

  function timeOn(timestamp) {
    const formatted = new Date(timestamp).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
    });
    return formatted;
  }

  if (integrationsLoading) {
    return (
      <div className="absolute top-1/2 left-1/2 -translate-1/2">
        <span className="material-symbols-outlined animate-spin text-[40px]! text-theme-purple font-bold!">progress_activity</span>
      </div>
    );
  }
  if (integrationsError) {
    return (
      <div className="dashboard-error flex h-full my-auto items-center justify-center">
        <p className="text-secondary text-sm">Failed to load data. Please try again.</p>
      </div>
    );
  }

  console.log(integrations);
  return (
    <div>
      <div className="grid grid-cols-3 gap-2.5 max-xl:grid-cols-2 max-md:grid-cols-1">
        {integrations.map((integration) => {
          const { key, icon } = getCredentialIcon(integration.type);

          return (
            <div key={integration.id} className="bg-component-bg p-5 rounded-[12px] border border-component-border cursor-pointer shadow-theme-shadow">
              <div className="flex gap-x-2.5 items-center mb-2.75">
                <div className="flex-none w-10 h-10 rounded-[12px] overflow-hidden">
                  <img src={icon} alt={key} className="w-full h-full object-contain" />
                </div>

                <div className="flex grow items-start gap-x-2 justify-between">
                  <div>
                    <p className="text-primary text-[14px] font-semibold">{integration.name}</p>
                    <p className="text-secondary text-[12px]">{key || ""}</p>
                  </div>

                  <div className={`rounded-[16px] px-1.75 py-1 ${integration.connected == true ? "bg-green-bg" : "bg-red-bg"}`}>
                    {integration.connected == true ? (
                      <div className="flex gap-x-1 items-center">
                        <span className="material-symbols-outlined text-[12px]! leading-none! text-theme-green">check_circle</span>
                        <p className="text-theme-green font-semibold text-[12px]">Connected</p>
                      </div>
                    ) : (
                      <div className="flex gap-x-1 items-center">
                        <span className="material-symbols-outlined text-[12px]! leading-none! text-theme-red">x_circle</span>
                        <p className="text-theme-red font-semibold text-[12px]">Disconnected</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <p className="text-secondary text-[12px] mb-2.75">{integration.type}</p>

              <div className="h-1 border-t border-component-border mb-2.75"></div>

              <div className="flex gap-x-3.75">
                <div>
                  <p className="text-primary text-[12px]">Last Updated</p>
                  <p className="text-secondary text-[12px]">{timeAgo(integration.updatedAt)}</p>
                </div>

                <div>
                  <p className="text-primary text-[12px]">Created On</p>
                  <p className="text-secondary text-[12px]">{timeOn(integration.createdAt)}</p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Integrations;
