import React, { useState } from "react";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { fetchWorkflows, fetchCreateWorkflow, fetchIntegrations } from "../../api/automation";
import Workflows from "../../components/Workflows";
import Integrations from "../../components/Integrations";

function Automation() {
  const { data: workflows = [] } = useQuery({ queryKey: ["workflows"], queryFn: fetchWorkflows });
  const { data: integrations = [], isLoading: integrationsLoading, isError: integrationsError } = useQuery({ queryKey: ["integrations"], queryFn: fetchIntegrations });

  const [activePath, setActivePath] = useState("workflow");
  const [isLoading, setIsLoading] = useState(false);
  const [openCredentialModal, setOpenCredentialModal] = useState(false);

  const queryClient = useQueryClient();
  const activeWorkflows = workflows.filter((workflow) => workflow.active === true).length;
  const activeIntegrations = integrations.filter((integration) => integration.connected === true).length;

  async function createWorkflow() {
    try {
      setIsLoading(true);
      const workflow = await fetchCreateWorkflow();
      await queryClient.invalidateQueries({ queryKey: ["workflows"] });
      toast(<CustomToast type={"success"} title="Workflow Created" message="Workflow created successfully." />);
    } catch (error) {
      toast(<CustomToast type={"failed"} title="Workflow Creation Failed" message="Workflow could not be created. Please try again." />);
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div>
      {isLoading && (
        <div>
          <div className="fixed w-screen h-screen top-0 left-0 backdrop-blur-xs z-999999"></div>
          <div className="w-fit fixed top-1/2 left-1/2 -translate-1/2 z-9999999">
            <span className="material-symbols-outlined animate-spin text-[40px]! text-theme-purple font-bold!">progress_activity</span>
          </div>
        </div>
      )}
      {activePath === "workflow" && (
        <div className="flex max-md:flex-wrap-reverse items-end justify-between">
          <div className="flex pl-1 gap-x-1 max-md:w-full max-md:px-0 max-md:mt-3">
            <p className="text-secondary text-[11px]">
              {activeWorkflows} active {activeWorkflows > 1 ? "workflows" : "workflow"} out of {workflows.length} {workflows.length > 1 ? "workflows" : "workflow"}
            </p>
          </div>

          <button onClick={() => createWorkflow()} className="py-2 px-3 bg-violet-bg text-white rounded-lg font-medium flex items-center gap-x-1">
            <span className="material-symbols-outlined text-[14px]!">edit</span>
            <span className="text-[12px] leading-none">Create Workflow</span>
          </button>
        </div>
      )}
      {activePath === "integration" && (
        <div className="flex max-md:flex-wrap-reverse items-end justify-between">
          <div className="flex pl-1 gap-x-1 max-md:w-full max-md:px-0 max-md:mt-3">
            <p className="text-secondary text-[11px]">
              {activeIntegrations} connected {integrations > 1 ? "integrations" : "integrations"} out of {integrations.length} {integrations.length > 1 ? "integrations" : "integration"}
            </p>
          </div>

          <button onClick={() => setOpenCredentialModal(true)} className="py-2 px-3 bg-violet-bg text-white rounded-lg font-medium flex items-center gap-x-1">
            <span className="material-symbols-outlined text-[14px]!">edit</span>
            <span className="text-[12px] leading-none">Create Credential</span>
          </button>
        </div>
      )}
      {activePath === "data-table" && (
        <div className="flex max-md:flex-wrap-reverse items-end justify-between">
          <div className="flex pl-1 gap-x-1 max-md:w-full max-md:px-0 max-md:mt-3">
            <p className="text-secondary text-[11px]">
              {activeWorkflows} active {activeWorkflows > 1 ? "integrations" : "integration"} out of {workflows.length} {workflows.length > 1 ? "integrations" : "integration"}
            </p>
          </div>

          <button className="py-2 px-3 bg-violet-bg text-white rounded-lg font-medium flex items-center gap-x-1">
            <span className="material-symbols-outlined text-[14px]!">edit</span>
            <span className="text-[12px] leading-none">Create Table</span>
          </button>
        </div>
      )}

      <div className="border-b border-component-border mb-3.75">
        <nav className="flex items-center overflow-x-auto">
          <button onClick={() => setActivePath("workflow")} className="pr-3 py-2.75 flex gap-x-1.75 items-center relative flex-none">
            <span className={`material-symbols-outlined text-[14px]! font-medium! ${activePath === "workflow" ? "text-theme-purple" : "text-secondary"}`}>conversion_path</span>
            <p className={`text-sm font-medium ${activePath === "workflow" ? "text-theme-purple" : "text-secondary"}`}>Workflows</p>
            {activePath === "workflow" && <div className="absolute bottom-0 left-0 w-full border-b-2 border-theme-purple" />}
          </button>

          <button onClick={() => setActivePath("integration")} className="px-3 py-2.75 flex gap-x-1.75 items-center relative flex-none">
            <span className={`material-symbols-outlined text-[14px]! font-medium! ${activePath === "integration" ? "text-theme-purple" : "text-secondary"}`}>usb</span>
            <p className={`text-sm font-medium ${activePath === "integration" ? "text-theme-purple" : "text-secondary"}`}>Integrations</p>
            {activePath === "integration" && <div className="absolute bottom-0 left-0 w-full border-b-2 border-theme-purple" />}
          </button>

          <button onClick={() => setActivePath("data-table")} className="pl-3 py-2.75 flex gap-x-1.75 items-center relative flex-none">
            <span className={`material-symbols-outlined text-[14px]! font-medium! ${activePath === "data-table" ? "text-theme-purple" : "text-secondary"}`}>database</span>
            <p className={`text-sm font-medium ${activePath === "data-table" ? "text-theme-purple" : "text-secondary"}`}>Data Tables</p>
            {activePath === "data-table" && <div className="absolute bottom-0 left-0 w-full border-b-2 border-theme-purple" />}
          </button>
        </nav>
      </div>

      {activePath === "workflow" && <Workflows />}
      {activePath === "integration" && <Integrations openModal={openCredentialModal} setOpenModal={setOpenCredentialModal} />}
      {activePath === "data-table" && <div>Data Tables</div>}
    </div>
  );
}

export default Automation;
