import React from "react";
import { useState } from "react";
import WorkflowEditor from "../../components/WorkflowEditor";
import { getWorkflows } from "../../api/automation";

function Automation() {
  const [activePath, setActivePath] = useState("workflow");
  return (
    <div>
      <div className="border-b border-component-border mb-2.75">
        <nav className="flex items-center">
          <button onClick={() => setActivePath("workflow")} className="px-3 py-2.75 flex gap-x-1.75 items-center relative">
            <span className={`material-symbols-outlined text-[14px]! font-medium! ${activePath == "workflow" ? "text-theme-purple" : "text-secondary"}`}>conversion_path</span>
            <p className={`text-sm font-medium ${activePath == "workflow" ? "text-theme-purple" : "text-secondary"}`}>Workflows</p>
            {activePath == "workflow" && <div className="absolute -bottom-0.5 left-0 w-full border-b-2 border-theme-purple"></div>}
          </button>
          <button onClick={() => setActivePath("integration")} className="px-3 py-2.75 flex gap-x-1.75 items-center relative">
            <span className={`material-symbols-outlined text-[14px]! font-medium! ${activePath == "integration" ? "text-theme-purple" : "text-secondary"}`}>usb</span>
            <p className={`text-sm font-medium ${activePath == "integration" ? "text-theme-purple" : "text-secondary"}`}>Integrations</p>
            {activePath == "integration" && <div className="absolute -bottom-0.5 left-0 w-full border-b-2 border-theme-purple"></div>}
          </button>
          <button onClick={() => setActivePath("data-table")} className="px-3 py-2.75 flex gap-x-1.75 items-center relative">
            <span className={`material-symbols-outlined text-[14px]! font-medium! ${activePath == "data-table" ? "text-theme-purple" : "text-secondary"}`}>database</span>
            <p className={`text-sm font-medium ${activePath == "data-table" ? "text-theme-purple" : "text-secondary"}`}>Data Tables</p>
            {activePath == "data-table" && <div className="absolute -bottom-0.5 left-0 w-full border-b-2 border-theme-purple"></div>}
          </button>
        </nav>
      </div>
      <div className="grid grid-cols-4 gap-x-3.75 mb-2.75">
        <div className="p-3.75 rounded-[12px] bg-component-bg border border-component-border">
          <p className="text-secondary font-medium text-sm mb-2">Active Workflows</p>
          <p className="text-theme-green leading-none text-lg font-bold">6</p>
        </div>
        <div className="p-3.75 rounded-[12px] bg-component-bg border border-component-border">
          <p className="text-secondary font-medium text-sm mb-2">Paused Workflows</p>
          <p className="text-theme-orange leading-none text-lg font-bold">2</p>
        </div>
        <div className="p-3.75 rounded-[12px] bg-component-bg border border-component-border">
          <p className="text-secondary font-medium text-sm mb-2">Prod. Executions</p>
          <p className="text-theme-purple leading-none text-lg font-bold">10223123134</p>
        </div>
        <div className="p-3.75 rounded-[12px] bg-component-bg border border-component-border">
          <p className="text-secondary font-medium text-sm mb-2">Failed Prod. Executions</p>
          <p className="text-theme-red leading-none text-lg font-bold">3</p>
        </div>
      </div>
      <div className="flex flex-col gap-y-2">
        <div className="p-6.5 rounded-lg bg-component-bg"></div>
      </div>
    </div>
  );
}

export default Automation;
