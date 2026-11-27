import React from "react";
import { useState } from "react";
import { toast } from "react-toastify";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { fetchWorkflows, fetchSummary, fetchDuplicateWorkflow, fetchDeleteWorkflow, fetchPublishWorkflow, fetchUnpublishWorkflow, fetchCreateWorkflow, fetchRenameWorkflow } from "../../api/automation";
import { Tooltip, TooltipContent, TooltipTrigger } from "../../components/shadcn/tooltip";
import { Button } from "@/components/shadcn/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/shadcn/dropdown-menu";

import WorkflowEditor from "../../components/WorkflowEditor";
import CustomToast from "../../components/CustomToast";

function Automation() {
  const { data: workflows, isLoading: workflowsLoading, isError: workflowsError } = useQuery({ queryKey: ["workflows"], queryFn: fetchWorkflows });
  const { data: summary, isLoading: summaryLoading, isError: summaryError } = useQuery({ queryKey: ["summary"], queryFn: fetchSummary });

  const [activePath, setActivePath] = useState("workflow");
  const [deleteWorkflowModal, setDeleteWorkflowModal] = useState(null);
  const [renameWorkflow, setRenameWorkflow] = useState([null, ""]);
  const [isRenaming, setIsRenaming] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const queryClient = useQueryClient();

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

  function uniqueCredentialsUsed(nodes) {
    const credentialIds = nodes.filter((node) => node.credentials).flatMap((node) => Object.values(node.credentials).map((credential) => credential.id));

    return [...new Set(credentialIds)].length;
  }

  async function duplicateWorkflow(workflow) {
    try {
      setIsLoading(true);
      const { id, createdAt, updatedAt, versionId, activeVersion, activeVersionId, active, ...workflowData } = workflow;
      await fetchDuplicateWorkflow(workflow);
      await queryClient.invalidateQueries({ queryKey: ["workflows"] });
      toast(<CustomToast type={"success"} title="Workflow Duplicated" message="Workflow duplicated successfully." />);
    } catch {
      toast(<CustomToast type={"failed"} title="Workflow Duplicate Failed" message="Workflow could not be duplicated. Please try again." />);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleRenameWorkflow(workflowId, name) {
    if (!name.trim() || isRenaming) return;

    try {
      setIsRenaming(true);
      await fetchRenameWorkflow(workflowId, name.trim());
      await queryClient.invalidateQueries({
        queryKey: ["workflows"],
      });
      toast(<CustomToast type="success" title="Workflow Renamed" message="Workflow renamed successfully." />);
    } catch (error) {
      console.error(error);
      toast(<CustomToast type="failed" title="Workflow Rename Failed" message="Workflow could not be renamed. Please try again." />);
    } finally {
      setIsRenaming(false);
      setRenameWorkflow([null, ""]);
    }
  }

  async function deleteWorkflow(workflowId) {
    try {
      setIsLoading(true);
      await fetchDeleteWorkflow(workflowId);
      await queryClient.invalidateQueries({ queryKey: ["workflows"] });
      toast(<CustomToast type={"success"} title="Workflow Deleted" message="Workflow deleted successfully." />);
    } catch {
      toast(<CustomToast type={"failed"} title="Workflow Delete Failed" message="Workflow could not be deleted. Please try again." />);
    } finally {
      setIsLoading(false);
    }
  }

  async function publishWorkflow(workflowId) {
    try {
      setIsLoading(true);
      await fetchPublishWorkflow(workflowId);
      await queryClient.invalidateQueries({ queryKey: ["workflows"] });
      toast(<CustomToast type={"success"} title="Workflow Published" message="Workflow published successfully." />);
    } catch {
      toast(<CustomToast type={"failed"} title="Workflow Publish Failed" message="Workflow could not be published. Please try again." />);
    } finally {
      setIsLoading(false);
    }
  }

  async function unpublishWorkflow(workflowId) {
    try {
      setIsLoading(true);
      await fetchUnpublishWorkflow(workflowId);
      await queryClient.invalidateQueries({ queryKey: ["workflows"] });
      toast(<CustomToast type={"success"} title="Workflow Unpublished" message="Workflow unpublished successfully." />);
    } catch {
      toast(<CustomToast type={"failed"} title="Workflow Unpublish Failed" message="Workflow could not be unpublished. Please try again." />);
    } finally {
      setIsLoading(false);
    }
  }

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

  if (workflowsLoading || summaryLoading) {
    return (
      <div className="absolute top-1/2 left-1/2 -translate-1/2">
        <span className="material-symbols-outlined animate-spin text-[40px]! text-theme-purple font-bold!">progress_activity</span>
      </div>
    );
  }
  if (workflowsError || summaryError) {
    return (
      <div className="dashboard-error flex h-full my-auto items-center justify-center">
        <p className="text-secondary text-sm">Failed to load data. Please try again.</p>
      </div>
    );
  }

  return (
    <div>
      {deleteWorkflowModal != null && (
        <div className="fixed h-screen w-screen top-0 left-0 backdrop-blur-xs z-999 px-5">
          <div className="w-full h-full flex justify-center items-center">
            <div onClick={(e) => e.stopPropagation()} className="bg-component-bg max-w-100 border border-component-border rounded-xl overflow-hidden shadow-theme-shadow">
              <div className="py-4 px-3 border-b border-component-border">
                <h3 className="font-bold text-primary text-[16px] mb-1">Are you absolutely sure?</h3>
                <p className="text-secondary text-[13px]">This action cannot be undone. This will permanently delete the workflow from our servers.</p>
              </div>
              <div className="py-4 px-3 flex gap-x-2 justify-end">
                <button onClick={() => setDeleteWorkflowModal(null)} className="text-sm! bg-red-bg p-2 text-theme-red font-bold rounded-md cursor-pointer">
                  Cancel
                </button>
                <button
                  onClick={() => {
                    deleteWorkflow(deleteWorkflowModal), setDeleteWorkflowModal(null);
                  }}
                  className="text-sm! bg-green-bg p-2 text-theme-green font-bold rounded-md cursor-pointer"
                >
                  Proceed
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {isLoading && (
        <div>
          <div className="fixed w-screen h-screen top-0 left-0 backdrop-blur-xs z-999999"></div>
          <div className="absolute top-1/2 left-1/2 -translate-1/2 z-9999999">
            <span className="material-symbols-outlined animate-spin text-[40px]! text-theme-purple font-bold!">progress_activity</span>
          </div>
        </div>
      )}
      {activePath == "workflow" && (
        <div className="flex items-end justify-between">
          <div className="flex pl-1 gap-x-1">
            <p className="text-secondary text-[11px]">
              {workflows.filter((workflow) => workflow.active == true).length} active {workflows.filter((workflow) => workflow.active == true).length > 1 ? "workflows" : "workflow"} out of {workflows.length} {workflows.length > 1 ? "workflows" : "workflow"}
            </p>
          </div>
          <button onClick={() => createWorkflow()} className="py-2 px-3 bg-violet-bg text-white rounded-lg font-medium flex items-center gap-x-1">
            <span className="material-symbols-outlined text-[14px]!">edit</span>
            <span className="text-[12px] leading-none">Create Workflow</span>
          </button>
        </div>
      )}
      <div className="border-b border-component-border mb-3.75">
        <nav className="flex items-center">
          <button onClick={() => setActivePath("workflow")} className="pr-3 py-2.75 flex gap-x-1.75 items-center relative">
            <span className={`material-symbols-outlined text-[14px]! font-medium! ${activePath == "workflow" ? "text-theme-purple" : "text-secondary"}`}>conversion_path</span>
            <p className={`text-sm font-medium ${activePath == "workflow" ? "text-theme-purple" : "text-secondary"}`}>Workflows</p>
            {activePath == "workflow" && <div className="absolute -bottom-0.5 left-0 w-full border-b-2 border-theme-purple"></div>}
          </button>
          <button onClick={() => setActivePath("integration")} className="px-3 py-2.75 flex gap-x-1.75 items-center relative">
            <span className={`material-symbols-outlined text-[14px]! font-medium! ${activePath == "integration" ? "text-theme-purple" : "text-secondary"}`}>usb</span>
            <p className={`text-sm font-medium ${activePath == "integration" ? "text-theme-purple" : "text-secondary"}`}>Integrations</p>
            {activePath == "integration" && <div className="absolute -bottom-0.5 left-0 w-full border-b-2 border-theme-purple"></div>}
          </button>
          <button onClick={() => setActivePath("data-table")} className="pl-3 py-2.75 flex gap-x-1.75 items-center relative">
            <span className={`material-symbols-outlined text-[14px]! font-medium! ${activePath == "data-table" ? "text-theme-purple" : "text-secondary"}`}>database</span>
            <p className={`text-sm font-medium ${activePath == "data-table" ? "text-theme-purple" : "text-secondary"}`}>Data Tables</p>
            {activePath == "data-table" && <div className="absolute -bottom-0.5 left-0 w-full border-b-2 border-theme-purple"></div>}
          </button>
        </nav>
      </div>
      <div className="grid grid-cols-4 gap-x-3.75 mb-3.75">
        <div className="p-3.75 rounded-[12px] bg-component-bg border border-component-border relative">
          <p className="text-secondary font-medium text-sm mb-2">Active Workflows</p>
          <p className="text-primary leading-none text-lg font-bold">{workflows.filter((workflow) => workflow.active == true).length}</p>
          <div className="bg-green-bg p-2 rounded-md w-fit absolute top-2 right-2 flex items-center justify-center">
            <span className="material-symbols-outlined leading-none text-[12px]! text-theme-green">toggle_on</span>
          </div>
        </div>
        <div className="p-3.75 rounded-[12px] bg-component-bg border border-component-border relative">
          <p className="text-secondary font-medium text-sm mb-2">Paused Workflows</p>
          <p className="text-primary leading-none text-lg font-bold">{workflows.filter((workflow) => workflow.active == false).length}</p>
          <div className="bg-orange-bg p-2 rounded-md w-fit absolute top-2 right-2 flex items-center justify-center">
            <span className="material-symbols-outlined leading-none text-[12px]! text-theme-orange">hourglass_pause</span>
          </div>
        </div>
        <div className="p-3.75 rounded-[12px] bg-component-bg border border-component-border relative">
          <p className="text-secondary font-medium text-sm mb-2">Prod. Executions</p>
          <p className="text-primary leading-none text-lg font-bold">{summary.total.value}</p>
          <div className="bg-purple-bg p-2 rounded-md w-fit absolute top-2 right-2 flex items-center justify-center">
            <span className="material-symbols-outlined leading-none text-[12px]! text-theme-purple">recenter</span>
          </div>
        </div>
        <div className="p-3.75 rounded-[12px] bg-component-bg border border-component-border relative">
          <p className="text-secondary font-medium text-sm mb-2">Failed Prod. Executions</p>
          <p className="text-primary leading-none text-lg font-bold">{summary.failed.value}</p>
          <div className="bg-red-bg p-2 rounded-md w-fit absolute top-2 right-2 flex items-center justify-center">
            <span className="material-symbols-outlined leading-none text-[12px]! text-theme-red">error</span>
          </div>
        </div>
      </div>
      <div className="flex flex-col gap-y-2">
        {workflows
          .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
          .map((workflow) => (
            <div key={workflow.id} className="p-4 rounded-[12px] bg-component-bg border border-component-border cursor-pointer flex gap-x-2 items-center justify-between">
              <div className="flex items-center gap-x-4">
                <div className={`${workflow.active == true ? "bg-green-bg" : "bg-orange-bg"} flex w-9 h-9 relative items-center rounded-lg`}>
                  <span className={`material-symbols-outlined text-[20px]! ${workflow.active == true ? "text-theme-green" : "text-theme-orange"} absolute top-1/2 left-1/2 -translate-1/2`}>{workflow.active == true ? "play_arrow" : "pause"}</span>
                </div>
                <div>
                  <div className="flex items-center mb-1 gap-x-1.75">
                    {renameWorkflow[0] === workflow.id ? (
                      <div className="flex items-center gap-x-2" onClick={(e) => e.stopPropagation()}>
                        <div className="relative">
                          <input
                            type="text"
                            value={renameWorkflow[1]}
                            autoFocus
                            disabled={isRenaming}
                            onChange={(e) => setRenameWorkflow([workflow.id, e.target.value])}
                            onBlur={() => {
                              if (!isRenaming) {
                                if (renameWorkflow[1].trim()) {
                                  handleRenameWorkflow(workflow.id, renameWorkflow[1]);
                                } else {
                                  setRenameWorkflow([null, ""]);
                                }
                              }
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter") {
                                e.preventDefault();
                                handleRenameWorkflow(workflow.id, renameWorkflow[1]);
                              }

                              if (e.key === "Escape" && !isRenaming) {
                                setRenameWorkflow([null, ""]);
                              }
                            }}
                            className="text-sm! font-semibold! text-primary! bg-transparent border-none outline-none ring-0 focus:ring-0 focus:outline-none p-0 m-0 w-fit field-sizing-content relative"
                          />

                          <div className="absolute bottom-0 left-0 w-full h-1 border-b border-dotted border-primary" />
                        </div>

                        {isRenaming && <span className="material-symbols-outlined animate-spin text-[14px]! text-secondary">progress_activity</span>}
                      </div>
                    ) : (
                      <p className="text-sm font-semibold text-primary">{workflow.name}</p>
                    )}

                    <div className={`${workflow.active == true ? "bg-green-bg text-theme-green" : "bg-orange-bg text-theme-orange"} text-[10px] font-semibold leading-none py-1.5 px-2.5 rounded-sm`}>{workflow.active == true ? "Active" : "Paused"}</div>
                  </div>
                  <p className="text-[12px] text-secondary">{`Last updated ${timeAgo(workflow.updatedAt)} | Created ${timeOn(workflow.createdAt)}`}</p>
                </div>
              </div>
              <div className="flex gap-x-3 items-center">
                <Tooltip>
                  <TooltipTrigger className="bg-button-bg h-fit py-1 px-2 flex items-center gap-x-2 rounded-sm">
                    <p className="material-symbols-outlined text-[14px]! leading-none! text-secondary">link_2</p>
                    <p className="text-secondary text-center font-bold leading-none! text-[12px]">{uniqueCredentialsUsed(workflow.nodes)}</p>
                  </TooltipTrigger>
                  <TooltipContent>Integrations</TooltipContent>
                </Tooltip>
                <Tooltip>
                  <TooltipTrigger className="bg-button-bg  h-fit py-1 px-2 flex items-center gap-x-2 rounded-sm">
                    <p className="material-symbols-outlined text-[14px]! leading-none! text-secondary">steps</p>
                    <p className="text-secondary text-center font-bold leading-none! text-[12px]">{workflow.nodes.length}</p>
                  </TooltipTrigger>
                  <TooltipContent>Steps</TooltipContent>
                </Tooltip>
                <DropdownMenu onClick={(e) => e.stopPropagation()}>
                  <DropdownMenuTrigger
                    render={
                      <Button variant="action" size="icon" className="h-fit bg-transparent flex items-center gap-x-2 rounded-sm">
                        <span className="material-symbols-outlined text-[17px]! leading-none! text-secondary">more_horiz</span>
                        <span className="sr-only leading-none!">Open menu</span>
                      </Button>
                    }
                  />
                  <DropdownMenuContent align="end" className="hover:cursor-pointer">
                    <DropdownMenuItem className="hover:cursor-pointer">Open</DropdownMenuItem>
                    <DropdownMenuItem onClick={() => setRenameWorkflow([workflow.id, workflow.name])} className="hover:cursor-pointer">
                      Rename
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={() => duplicateWorkflow(workflow)} className="hover:cursor-pointer">
                      Duplicate
                    </DropdownMenuItem>
                    {workflow.active == true ? (
                      <DropdownMenuItem onClick={() => unpublishWorkflow(workflow.id)} className="hover:cursor-pointer">
                        Unpublish
                      </DropdownMenuItem>
                    ) : (
                      <DropdownMenuItem onClick={() => publishWorkflow(workflow.id)} className="hover:cursor-pointer">
                        Publish
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={() => setDeleteWorkflowModal(workflow.id)} className="hover:cursor-pointer" variant="destructive">
                      Delete
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

export default Automation;
