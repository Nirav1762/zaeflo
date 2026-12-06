import React, { useEffect, useState } from "react";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";

import { Tooltip, TooltipContent, TooltipTrigger } from "./shadcn/tooltip";
import { Button } from "./shadcn/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "./shadcn/dropdown-menu";
import { fetchDataTables, fetchRenameTable, fetchDeleteTable, fetchCreateTable } from "../api/automation";

import { toast } from "react-toastify";
import CustomToast from "./CustomToast";

const DataTables = ({ openModal, setOpenModal }) => {
  const { data: dataTables = [], isLoading: tablesLoading, isError: tablesError } = useQuery({ queryKey: ["data-tables"], queryFn: fetchDataTables });

  const [deleteTableModal, setDeleteTableModal] = useState(null);
  const [tableName, setTableName] = useState("");
  const [missingName, setMissingName] = useState(false);
  const [renameTable, setRenameTable] = useState([null, ""]);
  const [isTableCreating, setIsTableCreating] = useState(false);
  const [isRenaming, setIsRenaming] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const queryClient = useQueryClient();
  const navigate = useNavigate();

  async function handleRenameTable(tableId, name) {
    if (!name.trim() || isRenaming) return;

    try {
      setIsRenaming(true);
      await fetchRenameTable(tableId, name.trim());
      await queryClient.invalidateQueries({ queryKey: ["data-tables"] });
      toast(<CustomToast type="success" title="Table Renamed" message="Table renamed successfully." />);
    } catch (error) {
      toast(<CustomToast type="failed" title="Table Rename Failed" message="Table could not be renamed. Please try again." />);
    } finally {
      setIsRenaming(false);
      setRenameTable([null, ""]);
    }
  }

  async function deleteTable(tableId) {
    try {
      setIsLoading(true);
      await fetchDeleteTable(tableId);
      await queryClient.invalidateQueries({ queryKey: ["data-tables"] });
      toast(<CustomToast type="success" title="Table Deleted" message="Table deleted successfully." />);
    } catch (error) {
      toast(<CustomToast type="failed" title="Table Deletion Failed" message="Table could not be deleted. Please try again." />);
    } finally {
      setIsLoading(false);
    }
  }

  async function handleCreateTable() {
    if (!tableName.trim() || isTableCreating) {
      setMissingName(!tableName.trim());
      return;
    }

    try {
      setIsTableCreating(true);
      await fetchCreateTable(tableName.trim());
      await queryClient.invalidateQueries({ queryKey: ["data-tables"] });

      setOpenModal(false);
      setTableName("");
      setMissingName(false);

      toast(<CustomToast type="success" title="Table Created" message="Table created successfully." />);
    } catch (error) {
      toast(<CustomToast type="failed" title="Table Creation Failed" message="Table could not be created. Please try again." />);
    } finally {
      setIsTableCreating(false);
    }
  }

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

  useEffect(() => {
    const handleWindowClick = () => {
      if (deleteTableModal) {
        setDeleteTableModal(null);
        return;
      }
      if (openModal && deleteTableModal == null) {
        setOpenModal(false);
        setTableName("");
        setMissingName(false);
        setIsTableCreating(false);
        return;
      }
    };

    window.addEventListener("click", handleWindowClick);

    return () => {
      window.removeEventListener("click", handleWindowClick);
    };
  }, [deleteTableModal]);

  if (tablesLoading) {
    return (
      <div className="absolute top-1/2 left-1/2 -translate-1/2">
        <span className="material-symbols-outlined animate-spin text-[40px]! text-theme-purple font-bold!">progress_activity</span>
      </div>
    );
  }
  if (tablesError) {
    return (
      <div className="dashboard-error flex h-full my-auto items-center justify-center">
        <p className="text-secondary text-sm">Failed to load data. Please try again.</p>
      </div>
    );
  }
  return (
    <div>
      {deleteTableModal != null && (
        <div className="fixed h-screen w-screen top-0 left-0 backdrop-blur-xs z-999 px-5">
          <div className="w-full h-full flex justify-center items-center">
            <div onClick={(e) => e.stopPropagation()} className="bg-component-bg max-w-100 border border-component-border rounded-xl overflow-hidden shadow-theme-shadow">
              <div className="py-4 px-3 border-b border-component-border">
                <h3 className="font-bold text-primary text-[16px] mb-1">Are you absolutely sure?</h3>
                <p className="text-secondary text-[13px]">This action cannot be undone. This will permanently delete the table from our servers.</p>
              </div>
              <div className="py-4 px-3 flex gap-x-2 justify-end">
                <button onClick={() => setDeleteTableModal(null)} className="text-sm! bg-red-bg p-2 text-theme-red font-bold rounded-md cursor-pointer">
                  Cancel
                </button>
                <button
                  onClick={() => {
                    deleteTable(deleteTableModal), setDeleteTableModal(null);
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
          <div className="w-fit fixed top-1/2 left-1/2 -translate-1/2 z-9999999">
            <span className="material-symbols-outlined animate-spin text-[40px]! text-theme-purple font-bold!">progress_activity</span>
          </div>
        </div>
      )}
      {openModal && (
        <div
          onClick={() => {
            setOpenModal(false);
            setTableName("");
            setMissingName(false);
          }}
          className="fixed h-screen w-screen top-0 left-0 backdrop-blur-xs z-999 px-5"
        >
          <div className="w-full h-full flex justify-center items-center">
            <div onClick={(e) => e.stopPropagation()} className="py-4 px-3 bg-component-bg w-full max-w-100 border border-component-border rounded-xl overflow-hidden shadow-theme-shadow relative">
              <div className="mb-3">
                <p className="font-bold text-primary text-[16px]">Create Data Table</p>
                <button onClick={() => setOpenModal(false)} className="text-primary! absolute top-2 right-2 cursor-pointer">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>
              <div className="flex flex-col gap-4">
                <div>
                  <label className="mb-1 block text-sm text-secondary">Data Table Name</label>
                  <input
                    required={true}
                    type="text"
                    value={tableName}
                    onChange={(event) => {
                      setTableName(event.target.value);
                      setMissingName(false);
                    }}
                    className={`w-full rounded-lg border ${missingName ? "border-theme-red" : "border-component-border"} bg-transparent p-2 outline-none text-primary text-sm!`}
                    placeholder="Enter data table name"
                  />
                  {missingName && <p className="text-theme-red text-[10px] pl-1 mt-2">Data table name cannot be empty</p>}
                </div>
                <div className="mt-2 flex justify-end gap-2">
                  <button
                    onClick={() => {
                      setMissingName(false);
                      setTableName("");
                    }}
                    className="text-sm! bg-red-bg p-2 text-theme-red font-bold rounded-md cursor-pointer flex items-center gap-2"
                  >
                    Back
                  </button>
                  <button onClick={handleCreateTable} disabled={isTableCreating} className="text-sm! bg-green-bg p-2 text-theme-green font-bold rounded-md cursor-pointer inline-flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50">
                    <span>Save</span>
                    {isTableCreating && <span className="material-symbols-outlined animate-spin text-[14px]! text-secondary">progress_activity</span>}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="flex flex-col gap-y-2">
        {dataTables.map((table) => (
          <div key={table.id} onClick={() => navigate(`/automation/data-table/${encodeURIComponent(table.id)}/${encodeURIComponent(table.name)}?tab=data-table`)} className="p-4 rounded-[12px] bg-component-bg border border-component-border cursor-pointer flex gap-x-2 items-center justify-between max-md:flex-wrap max-md:p-3">
            <div className="flex items-center gap-x-4 max-md:mb-5 max-md:items-start max-md:flex-wrap max-md:w-full">
              <div className="bg-purple-bg text-theme-purple flex-none flex w-9 h-9 relative items-center rounded-lg">
                <span className="material-symbols-outlined text-[20px]! absolute top-1/2 left-1/2 -translate-1/2">data_table</span>
              </div>
              <div className="max-md:w-full max-md:mt-3">
                <div className="flex items-center mb-1 gap-x-1.75">
                  {renameTable[0] === table.id ? (
                    <div className="flex items-center gap-x-2" onClick={(e) => e.stopPropagation()}>
                      <div className="relative">
                        <input
                          type="text"
                          value={renameTable[1]}
                          autoFocus
                          disabled={isRenaming}
                          onChange={(e) => setRenameTable([table.id, e.target.value])}
                          onBlur={() => {
                            if (!isRenaming) {
                              if (renameTable[1].trim()) {
                                handleRenameTable(table.id, renameTable[1]);
                              } else {
                                setRenameTable([null, ""]);
                              }
                            }
                          }}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleRenameTable(table.id, renameTable[1]);
                            }

                            if (e.key === "Escape" && !isRenaming) {
                              setRenameTable([null, ""]);
                            }
                          }}
                          className="text-sm! font-semibold! text-primary! bg-transparent border-none outline-none ring-0 focus:ring-0 focus:outline-none p-0 m-0 w-fit field-sizing-content relative"
                        />

                        <div className="absolute bottom-0 left-0 w-full h-1 border-b border-dotted border-primary" />
                      </div>

                      {isRenaming && <span className="material-symbols-outlined animate-spin text-[14px]! text-secondary">progress_activity</span>}
                    </div>
                  ) : (
                    <p className="text-sm font-semibold text-primary">{table.name}</p>
                  )}
                </div>
                <p className="text-[12px] text-secondary">{`Last updated ${timeAgo(table.updatedAt)} | Created ${timeOn(table.createdAt)}`}</p>
              </div>
            </div>
            <div className="flex gap-x-3 items-center max-md:w-full">
              <Tooltip>
                <TooltipTrigger className="bg-button-bg h-fit py-1 px-2 flex items-center gap-x-2 rounded-sm">
                  <p className="material-symbols-outlined text-[13px]! leading-none! text-secondary">table_rows</p>
                  <p className="text-secondary text-center font-bold leading-none! text-[12px]">{table.rows.length}</p>
                </TooltipTrigger>
                <TooltipContent>Rows</TooltipContent>
              </Tooltip>
              <Tooltip>
                <TooltipTrigger className="bg-button-bg  h-fit py-1 px-2 flex items-center gap-x-2 rounded-sm">
                  <p className="material-symbols-outlined text-[14px]! leading-none! text-secondary">view_column</p>
                  <p className="text-secondary text-center font-bold leading-none! text-[12px]">{table.columns.length}</p>
                </TooltipTrigger>
                <TooltipContent>Columns</TooltipContent>
              </Tooltip>
              <DropdownMenu>
                <DropdownMenuTrigger
                  onClick={(e) => e.stopPropagation()}
                  render={
                    <Button variant="action" size="icon" className="h-fit bg-transparent flex items-center gap-x-2 rounded-sm">
                      <span className="material-symbols-outlined text-[17px]! leading-none! text-secondary">more_horiz</span>
                      <span className="sr-only leading-none!">Open menu</span>
                    </Button>
                  }
                />
                <DropdownMenuContent onClick={(e) => e.stopPropagation()} align="end" className="hover:cursor-pointer">
                  <DropdownMenuItem onClick={() => setRenameTable([table.id, table.name])} className="hover:cursor-pointer">
                    Rename
                  </DropdownMenuItem>
                  <DropdownMenuItem className="hover:cursor-pointer">Download CSV</DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onClick={(e) => {
                      e.stopPropagation(), setDeleteTableModal(table.id);
                    }}
                    className="hover:cursor-pointer"
                    variant="destructive"
                  >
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
};

export default DataTables;
