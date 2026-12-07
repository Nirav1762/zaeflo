import React, { useMemo, useState, useCallback, useRef, useEffect } from "react";

import { useParams } from "react-router-dom";
import { AgGridReact } from "ag-grid-react";
import { AllCommunityModule, ModuleRegistry, themeQuartz } from "ag-grid-community";
import { useQueryClient, useQuery } from "@tanstack/react-query";

import { fetchDataTables, fetchDataTableRows, fetchAddTableColumn, fetchAddTableRow, fetchUpdateTableRow, fetchDeleteTableRows, fetchRenameTableColumn, fetchDeleteTableColumn } from "@/api/automation";

import { toast } from "react-toastify";
import CustomToast from "@/components/CustomToast";

import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/shadcn/dropdown-menu";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shadcn/select";

ModuleRegistry.registerModules([AllCommunityModule]);

const agGridTheme = themeQuartz.withParams({
  backgroundColor: "var(--theme-component-bg)",
  foregroundColor: "var(--theme-text-primary)",

  headerBackgroundColor: "var(--theme-component-bg)",
  headerTextColor: "var(--theme-text-secondary)",
  headerFontSize: "11px",
  headerFontWeight: "800",
  headerFontFamily: "inherit",
  accentColor: "var(--theme-purple)",

  borderColor: "var(--theme-component-border)",
  rowHoverColor: "var(--theme-table-hover-bg)",

  fontFamily: "inherit",
  fontSize: "13px",
  textColor: "var(--theme-text-secondary)",

  cellFocusBorder: "none",
  columnDragIndicatorColor: "var(--theme-violet-bg)",
  columnDragIndicatorWidth: "2px",

  popupBackgroundColor: "var(--theme-component-bg)",
  menuBackgroundColor: "var(--theme-input-bg)",
});

const normalizeType = (type) => {
  const value = String(type || "string").toLowerCase();

  return ["string", "number", "boolean", "date"].includes(value) ? value : "string";
};

const getDefaultValue = (type) => {
  switch (normalizeType(type)) {
    case "boolean":
      return false;
    case "number":
    case "date":
      return null;
    default:
      return "";
  }
};

const ColumnHeader = ({ displayName, column, sourceColumn, onRename, onDelete, isLoading, progressSort, showColumnMenu, showFilter }) => {
  const [isRenaming, setIsRenaming] = useState(false);
  const [name, setName] = useState(displayName);
  const [isFilterActive, setIsFilterActive] = useState(() => column?.isFilterActive?.() ?? false);

  const inputRef = useRef(null);
  const menuButtonRef = useRef(null);
  const filterButtonRef = useRef(null);
  const cancelRenameRef = useRef(false);

  useEffect(() => {
    if (!column) return;

    const updateFilterState = () => {
      setIsFilterActive(column.isFilterActive());
    };

    updateFilterState();
    column.addEventListener("filterChanged", updateFilterState);

    return () => {
      column.removeEventListener("filterChanged", updateFilterState);
    };
  }, [column]);

  useEffect(() => {
    if (!isRenaming) {
      setName(displayName);
    }
  }, [displayName, isRenaming]);

  useEffect(() => {
    if (isRenaming) {
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }, [isRenaming]);

  const saveRename = () => {
    if (cancelRenameRef.current) {
      cancelRenameRef.current = false;
      return;
    }

    if (isLoading) return;

    const trimmedName = name.trim();

    if (!trimmedName) {
      setName(displayName);
      setIsRenaming(false);
      return;
    }

    if (trimmedName === displayName) {
      setIsRenaming(false);
      return;
    }

    onRename(sourceColumn, trimmedName);
    setIsRenaming(false);
  };

  const sort = column?.getSort?.();

  return (
    <div className="flex w-full h-full items-center justify-between gap-2 min-w-0">
      {isRenaming ? (
        <input
          ref={inputRef}
          type="text"
          value={name}
          disabled={isLoading}
          onChange={(e) => setName(e.target.value)}
          onBlur={saveRename}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              e.currentTarget.blur();
            }

            if (e.key === "Escape") {
              e.preventDefault();

              cancelRenameRef.current = true;
              setName(displayName);
              setIsRenaming(false);
            }
          }}
          onClick={(e) => e.stopPropagation()}
          className="w-full min-w-0 bg-transparent text-primary text-xs font-bold outline-none border-b border-dotted border-primary"
        />
      ) : (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            progressSort?.(e.shiftKey);
          }}
          onDoubleClick={(e) => e.stopPropagation()}
          title={`Sort by ${displayName}`}
          className="flex items-center gap-1 min-w-0 flex-1 text-left text-secondary font-bold text-[11px] tracking-wide hover:text-primary"
        >
          <span className="truncate">{displayName}</span>

          {sort && <span className="material-symbols-outlined text-[14px]! shrink-0">{sort === "asc" ? "arrow_upward" : "arrow_downward"}</span>}
        </button>
      )}

      {!isRenaming && (
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            ref={filterButtonRef}
            type="button"
            title="Filter"
            onClick={(e) => {
              e.stopPropagation();
              showFilter?.(e.currentTarget);
            }}
            className={`relative flex items-center justify-center rounded-md p-1 transition-colors ${isFilterActive ? "bg-violet-bg/20 text-theme-purple hover:bg-violet-bg/30" : "text-secondary hover:bg-input-bg hover:text-primary"}`}
          >
            <span className="material-symbols-outlined text-[16px]!">filter_list</span>

            {isFilterActive && <span className="absolute top-0.5 right-0.5 h-1.5 w-1.5 rounded-full bg-theme-purple" />}
          </button>
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button ref={menuButtonRef} type="button" disabled={isLoading} onClick={(e) => e.stopPropagation()} className="flex items-center justify-center rounded-md p-1 text-secondary hover:bg-input-bg hover:text-primary disabled:opacity-50">
                  <span className="material-symbols-outlined text-[17px]!">more_vert</span>
                </button>
              }
            />

            <DropdownMenuContent align="end" className="min-w-32">
              <DropdownMenuItem
                disabled={isLoading}
                onClick={() => {
                  setName(displayName);
                  setIsRenaming(true);
                }}
                className="flex items-center gap-2 cursor-pointer"
              >
                <span className="material-symbols-outlined text-[16px]!">edit</span>
                Rename
              </DropdownMenuItem>

              <DropdownMenuItem disabled={isLoading} onClick={() => onDelete(sourceColumn)} className="flex items-center gap-2 cursor-pointer text-theme-red!">
                <span className="material-symbols-outlined text-[16px]!">delete</span>
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      )}
    </div>
  );
};

const BooleanCell = (params) => {
  const value = params.value === true || params.value === "true";

  return (
    <div className="flex h-full flex-col justify-center">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <button type="button" onClick={(event) => event.stopPropagation()} className={`py-1.5 px-2 w-fit h-fit rounded-md font-medium flex justify-center items-center gap-x-1 ${value ? "bg-green-bg text-theme-green" : "bg-red-bg text-theme-red"}`}>
              <span className="text-[11px] leading-none">{value ? "True" : "False"}</span>

              <span className="material-symbols-outlined text-[10px]! font-bold! text-secondary">unfold_more</span>
            </button>
          }
        />

        <DropdownMenuContent align="end" className="hover:cursor-pointer">
          <DropdownMenuItem onClick={() => params.node.setDataValue(params.colDef.field, true)} className="hover:cursor-pointer">
            True
          </DropdownMenuItem>

          <DropdownMenuItem onClick={() => params.node.setDataValue(params.colDef.field, false)} className="hover:cursor-pointer">
            False
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};

const Table = () => {
  const { tableId, tableName } = useParams();
  const routeTableId = tableId ?? tableName;

  const [isLoading, setIsLoading] = useState(false);

  const [hasSelectedRow, setHasSelectedRow] = useState(false);
  const [selectedRowsNumber, setSelectedRowsNumber] = useState(0);

  const [showDeleteConfirmation, setShowDeleteConfirmation] = useState(false);
  const [showColumnsConfig, setShowColumnsConfig] = useState(false);

  const [selectedColumnType, setSelectedColumnType] = useState(null);
  const [selectedColumnName, setSelectedColumnName] = useState("");

  const [missingName, setMissingName] = useState(false);
  const [missingType, setMissingType] = useState(false);

  const [isDeletingRows, setIsDeletingRows] = useState(false);

  const [deleteColumnModal, setDeleteColumnModal] = useState(null);
  const [isRenamingColumn, setIsRenamingColumn] = useState(false);

  const gridRef = useRef(null);
  const queryClient = useQueryClient();

  const {
    data: tables = [],
    isLoading: tablesLoading,
    isError: tablesError,
  } = useQuery({
    queryKey: ["data-tables"],
    queryFn: fetchDataTables,
  });

  const table = useMemo(() => {
    if (!routeTableId || !Array.isArray(tables)) {
      return null;
    }

    const requestedId = String(routeTableId);

    return (
      tables.find((item) => {
        return String(item.id) === requestedId || String(item.tableId) === requestedId || String(item.name) === requestedId;
      }) ?? null
    );
  }, [tables, routeTableId]);

  const tableIdValue = table?.id ?? table?.tableId;

  const {
    data: rows = [],
    isLoading: rowsLoading,
    isError: rowsError,
  } = useQuery({
    queryKey: ["data-table-rows", tableIdValue],
    queryFn: () => fetchDataTableRows(tableIdValue),
    enabled: Boolean(tableIdValue),
  });

  const columns = useMemo(() => {
    return (table?.columns || []).filter((column) => column.name && !["id", "createdAt", "updatedAt"].includes(column.name));
  }, [table]);

  const refreshTable = useCallback(async () => {
    await Promise.all([
      queryClient.invalidateQueries({
        queryKey: ["data-tables"],
      }),
      queryClient.invalidateQueries({
        queryKey: ["data-table-rows", tableIdValue],
      }),
    ]);
  }, [queryClient, tableIdValue]);

  const handleAddColumn = useCallback(async () => {
    if (!tableIdValue || isLoading) return;

    const name = selectedColumnName?.trim();
    const type = selectedColumnType;

    if (!name || !type) {
      setMissingName(!name);
      setMissingType(!type);
      return;
    }

    const normalizedType = normalizeType(type);

    const isDuplicate = columns.some((column) => column.name.trim().toLowerCase() === name.toLowerCase());

    if (isDuplicate) {
      toast(<CustomToast type="failed" title="Add Column Failed" message="A column with this name already exists." />);
      return;
    }

    try {
      setIsLoading(true);

      await fetchAddTableColumn(tableIdValue, {
        name,
        type: normalizedType,
      });

      if (normalizedType === "boolean" && rows.length > 0) {
        await Promise.all(
          rows.map((row) =>
            fetchUpdateTableRow(tableIdValue, row.id, {
              [name]: false,
            })
          )
        );
      }

      await refreshTable();

      toast(<CustomToast type="success" title="Column Added" message="Column was added successfully." />);

      setShowColumnsConfig(false);
      setSelectedColumnName("");
      setSelectedColumnType(null);
      setMissingName(false);
      setMissingType(false);
    } catch (error) {
      console.error("Add column error:", error);

      toast(<CustomToast type="failed" title="Add Column Failed" message="Column could not be added. Please try again." />);
    } finally {
      setIsLoading(false);
    }
  }, [tableIdValue, isLoading, selectedColumnName, selectedColumnType, columns, rows, refreshTable]);

  const handleAddRow = useCallback(async () => {
    if (!tableIdValue || isLoading) return;

    const newRow = {};

    columns.forEach((column) => {
      newRow[column.name] = getDefaultValue(column.type);
    });

    try {
      setIsLoading(true);

      await fetchAddTableRow(tableIdValue, newRow);
      await refreshTable();

      toast(<CustomToast type="success" title="Row Added" message="A new row was added successfully." />);
    } catch (error) {
      toast(<CustomToast type="failed" title="Add Row Failed" message="Could not add the row. Please try again." />);
    } finally {
      setIsLoading(false);
    }
  }, [tableIdValue, columns, isLoading, refreshTable]);

  const handleRenameColumn = useCallback(
    async (column, name) => {
      if (!tableIdValue || isRenamingColumn) return;

      if (!name.trim()) return;

      const duplicate = columns.some((item) => item.id !== column.id && item.name.trim().toLowerCase() === name.trim().toLowerCase());

      if (duplicate) {
        toast(<CustomToast type="failed" title="Rename Failed" message="A column with this name already exists." />);
        return;
      }

      try {
        setIsRenamingColumn(true);

        await fetchRenameTableColumn(tableIdValue, column.id, name.trim());

        await refreshTable();

        toast(<CustomToast type="success" title="Column Renamed" message="Column renamed successfully." />);
      } catch (error) {
        console.error("Rename column error:", error);

        toast(<CustomToast type="failed" title="Rename Failed" message="Column could not be renamed. Please try again." />);
      } finally {
        setIsRenamingColumn(false);
      }
    },
    [tableIdValue, columns, isRenamingColumn, refreshTable]
  );

  const handleDeleteColumn = useCallback(async () => {
    if (!tableIdValue || !deleteColumnModal || isLoading) return;

    try {
      setIsLoading(true);

      await fetchDeleteTableColumn(tableIdValue, deleteColumnModal.id);

      setDeleteColumnModal(null);

      await refreshTable();

      toast(<CustomToast type="success" title="Column Deleted" message="Column deleted successfully." />);
    } catch (error) {
      console.error("Delete column error:", error);

      toast(<CustomToast type="failed" title="Delete Failed" message="Column could not be deleted. Please try again." />);
    } finally {
      setIsLoading(false);
    }
  }, [tableIdValue, deleteColumnModal, isLoading, refreshTable]);

  const handleEdits = useCallback(
    async (params) => {
      if (params.node.rowPinned) return;

      const rowId = params.data?.id;
      const field = params.colDef.field;

      if (rowId == null || !field || isLoading) return;

      const column = columns.find((item) => item.name === field);

      if (!column) return;

      let value = params.newValue;

      const type = normalizeType(column.type);

      if (type === "number") {
        value = value === "" || value == null ? null : Number(value);

        if (value !== null && !Number.isFinite(value)) {
          params.node.setDataValue(field, params.oldValue);
          return;
        }
      }

      if (type === "boolean") {
        value = value === true || value === "true";
      }

      if (type === "date" && value === "") {
        value = null;
      }

      try {
        await fetchUpdateTableRow(tableIdValue, rowId, {
          [field]: value,
        });

        await refreshTable();
      } catch (error) {
        console.error("Update cell failed:", error);

        params.node.setDataValue(field, params.oldValue);

        toast(<CustomToast type="failed" title="Update Failed" message="Cell could not be updated. Please try again." />);
      }
    },
    [tableIdValue, columns, isLoading, refreshTable]
  );

  const defaultColOptions = useMemo(
    () => ({
      width: 150,
      minWidth: 100,
      filter: true,
      editable: true,
      sortable: true,
      resizable: true,
      suppressMovable: false,
      suppressHeaderMenuButton: false,
    }),
    []
  );

  const columnData = useMemo(() => {
    const dynamicColumns = columns.map((column) => {
      const type = normalizeType(column.type);

      const definition = {
        field: column.name,
        headerName: column.name,
        width: 270,
        minWidth: 100,
        cellClass: "cursor-text",
        unSortIcon: true,
        enableCellChangeFlash: true,

        headerComponent: ColumnHeader,

        headerComponentParams: {
          sourceColumn: column,
          onRename: handleRenameColumn,
          onDelete: setDeleteColumnModal,
          isLoading: isLoading || isRenamingColumn,
        },
      };

      if (type === "boolean") {
        definition.editable = false;
        definition.cellRenderer = BooleanCell;
        definition.filter = true;
        definition.cellClass = "cursor-pointer";
      }

      if (type === "number") {
        definition.cellDataType = "number";

        definition.valueParser = (params) => {
          if (params.newValue === "" || params.newValue == null) {
            return null;
          }

          const parsed = Number(params.newValue);

          return Number.isFinite(parsed) ? parsed : params.oldValue;
        };
      }

      if (type === "date") {
        definition.cellDataType = false;

        definition.valueFormatter = (params) => {
          if (!params.value) return "";

          const date = new Date(params.value);

          return Number.isNaN(date.getTime()) ? params.value : date.toLocaleDateString();
        };
      }

      return definition;
    });

    dynamicColumns.push({
      colId: "__addColumn",
      headerName: "",
      pinned: "right",
      lockPosition: "right",
      editable: false,
      filter: false,
      sortable: false,
      resizable: false,
      minWidth: 58,
      maxWidth: 58,
      flex: 0,
      suppressMovable: true,

      headerComponent: () => (
        <button
          type="button"
          title="Add column"
          onClick={(e) => {
            e.stopPropagation();
            setShowColumnsConfig(true);
          }}
          disabled={isLoading}
          className="flex h-full w-full items-center justify-center text-secondary hover:text-primary disabled:opacity-50"
        >
          <span className="material-symbols-outlined text-[20px]!">add</span>
        </button>
      ),

      cellRenderer: () => null,
    });

    return dynamicColumns;
  }, [columns, handleRenameColumn, isLoading, isRenamingColumn]);

  const gridColumns = useMemo(() => {
    return columnData.map((column) => {
      if (column.colId === "__addColumn") {
        return column;
      }

      return {
        ...column,

        cellRenderer: (params) => {
          if (params.node.rowPinned === "bottom") return null;

          if (column.cellRenderer === BooleanCell) {
            return <BooleanCell {...params} />;
          }

          return params.value ?? "";
        },
      };
    });
  }, [columnData]);

  const selectionColumnDef = useMemo(
    () => ({
      pinned: "left",
      lockPosition: "left",
      width: 55,
      minWidth: 45,
      maxWidth: 45,
      resizable: false,
      sortable: false,
      suppressHeaderMenuButton: true,

      cellRenderer: (params) => {
        if (params.node.rowPinned === "bottom") {
          return (
            <button
              type="button"
              title="Add row"
              onClick={(event) => {
                event.stopPropagation();
                handleAddRow();
              }}
              disabled={isLoading}
              className="flex h-full w-full items-center justify-center border-0 bg-transparent text-secondary hover:text-primary disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[20px]!">add</span>
            </button>
          );
        }

        return null;
      },
    }),
    [handleAddRow, isLoading]
  );

  const handleExportSelected = () => {
    const selectedRows = gridRef.current?.api.getSelectedRows();

    if (!selectedRows?.length) return;

    gridRef.current.api.exportDataAsCsv({
      fileName: `${table?.name || "Table"}.csv`,
      onlySelected: true,
    });
  };

  const handleBulkDelete = async () => {
    const selectedRows = gridRef.current?.api.getSelectedRows();

    setShowDeleteConfirmation(false);

    if (!selectedRows?.length || isDeletingRows) return;

    const rowIds = selectedRows.map((row) => Number(row.id)).filter((id) => Number.isInteger(id) && id > 0);

    if (!rowIds.length) return;

    try {
      setIsLoading(true);

      await fetchDeleteTableRows(tableIdValue, rowIds);

      gridRef.current?.api.deselectAll();

      await refreshTable();

      toast(<CustomToast type="success" title="Rows Deleted" message="rows deleted successfully." />);
    } catch (error) {
      toast(<CustomToast type="failed" title="Delete Failed" message="Could not delete selected rows." />);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const handleWindowClick = () => {
      if (showColumnsConfig) {
        setShowColumnsConfig(false);
        setSelectedColumnName("");
        setSelectedColumnType(null);
        setMissingName(false);
        setMissingType(false);
      }
    };

    window.addEventListener("click", handleWindowClick);

    return () => {
      window.removeEventListener("click", handleWindowClick);
    };
  }, [showColumnsConfig]);

  if (tablesLoading || rowsLoading) {
    return (
      <div className="absolute top-1/2 left-1/2 -translate-1/2">
        <span className="material-symbols-outlined animate-spin text-[40px]! text-theme-purple font-bold!">progress_activity</span>
      </div>
    );
  }

  if (tablesError || rowsError) {
    return (
      <div className="dashboard-error flex h-full my-auto items-center justify-center">
        <p className="text-secondary text-sm">Failed to load table data. Please try again.</p>
      </div>
    );
  }

  if (!table) {
    return (
      <div className="dashboard-error flex h-full my-auto items-center justify-center">
        <p className="text-secondary text-sm">Table not found.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col gap-3 relative">
      {showDeleteConfirmation && (
        <div className="fixed h-screen w-screen top-0 left-0 backdrop-blur-xs z-999 px-5">
          <div className="w-full h-full flex justify-center items-center">
            <div onClick={(e) => e.stopPropagation()} className="bg-component-bg max-w-100 border border-component-border rounded-xl overflow-hidden shadow-theme-shadow">
              <div className="py-4 px-3 border-b border-component-border">
                <h3 className="font-bold text-primary text-[16px] mb-1">Are you absolutely sure?</h3>

                <p className="text-secondary text-[13px]">This action cannot be undone. The selected rows will be permanently deleted.</p>
              </div>

              <div className="py-4 px-3 flex gap-x-2 justify-end">
                <button onClick={() => setShowDeleteConfirmation(false)} disabled={isDeletingRows} className="text-sm! bg-red-bg p-2 text-theme-red font-bold rounded-md cursor-pointer">
                  Cancel
                </button>

                <button onClick={handleBulkDelete} disabled={isDeletingRows} className="text-sm! bg-green-bg p-2 text-theme-green font-bold rounded-md cursor-pointer">
                  Proceed
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {deleteColumnModal && (
        <div className="fixed h-screen w-screen top-0 left-0 backdrop-blur-xs z-999 px-5">
          <div className="w-full h-full flex justify-center items-center">
            <div onClick={(e) => e.stopPropagation()} className="bg-component-bg max-w-100 border border-component-border rounded-xl overflow-hidden shadow-theme-shadow">
              <div className="py-4 px-3 border-b border-component-border">
                <h3 className="font-bold text-primary text-[16px] mb-1">Delete column?</h3>

                <p className="text-secondary text-[13px]">
                  Are you sure you want to permanently delete the <span className="font-bold text-primary">{deleteColumnModal.name}</span> column? All data stored in this column will also be deleted.
                </p>
              </div>

              <div className="py-4 px-3 flex gap-x-2 justify-end">
                <button onClick={() => setDeleteColumnModal(null)} disabled={isLoading} className="text-sm! bg-red-bg p-2 text-theme-red font-bold rounded-md cursor-pointer">
                  Cancel
                </button>

                <button onClick={handleDeleteColumn} disabled={isLoading} className="text-sm! bg-green-bg p-2 text-theme-green font-bold rounded-md cursor-pointer disabled:opacity-50">
                  Proceed
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showColumnsConfig && (
        <div className="fixed h-screen w-screen top-0 left-0 backdrop-blur-xs z-999 px-5">
          <div className="w-full h-full flex justify-center items-center">
            <div onClick={(e) => e.stopPropagation()} className="py-4 px-3 bg-component-bg w-full max-w-100 border border-component-border rounded-xl overflow-hidden shadow-theme-shadow relative">
              <div className="flex flex-col gap-4">
                <div>
                  <label className="mb-1 block text-sm text-secondary">
                    Column Name
                    <span className="text-theme-red ml-1">*</span>
                  </label>

                  <input
                    required={true}
                    type="text"
                    value={selectedColumnName}
                    onChange={(event) => {
                      setSelectedColumnName(event.target.value);
                      setMissingName(false);
                    }}
                    className={`w-full rounded-lg border ${missingName ? "border-theme-red" : "border-component-border"} bg-transparent p-2 outline-none text-primary text-sm!`}
                    placeholder="Enter column name"
                  />

                  {missingName && <p className="text-theme-red text-[10px] pl-1 mt-2">Column name cannot be empty</p>}
                </div>

                <div>
                  <label className="mb-1 block text-sm text-secondary">
                    Column Type
                    <span className="text-theme-red ml-1">*</span>
                  </label>

                  <Select
                    value={selectedColumnType}
                    onValueChange={(value) => {
                      setSelectedColumnType(value);
                      setMissingType(false);
                    }}
                  >
                    <SelectTrigger className="w-full">
                      <SelectValue placeholder="Select column type" className="text-sm! text-primary" />
                    </SelectTrigger>

                    <SelectContent side="bottom" sideOffset={4} align="start" alignItemWithTrigger={false} className="z-9999 top-0 left-0">
                      <SelectItem value="string">string</SelectItem>
                      <SelectItem value="number">number</SelectItem>
                      <SelectItem value="boolean">boolean</SelectItem>
                      <SelectItem value="dateTime">dateTime</SelectItem>
                    </SelectContent>
                  </Select>

                  {missingType && <p className="text-theme-red text-[10px] pl-1 mt-2">Column type cannot be empty</p>}
                </div>

                <div className="flex items-center gap-x-2 justify-end">
                  <button
                    onClick={() => {
                      setShowColumnsConfig(false);
                      setSelectedColumnName("");
                      setSelectedColumnType(null);
                      setMissingName(false);
                      setMissingType(false);
                    }}
                    className="text-sm! bg-red-bg p-2 text-theme-red font-bold rounded-md cursor-pointer flex items-center gap-2"
                  >
                    Back
                  </button>

                  <button onClick={handleAddColumn} disabled={isLoading} className="text-sm! bg-green-bg p-2 text-theme-green font-bold rounded-md cursor-pointer inline-flex items-center gap-2 disabled:cursor-not-allowed disabled:opacity-50">
                    <span>Save</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="fixed inset-0 z-999999">
          <div className="absolute inset-0 backdrop-blur-xs"></div>

          <div className="fixed w-fit top-1/2 left-1/2 -translate-1/2">
            <span className="material-symbols-outlined animate-spin text-[40px]! text-theme-purple font-bold!">progress_activity</span>
          </div>
        </div>
      )}

      <div className="flex gap-x-3 items-end justify-between max-md:flex-wrap-reverse">
        <p className="text-secondary text-[11px] pl-1">
          {hasSelectedRow ? (
            <>
              {selectedRowsNumber} of {rows.length} rows selected
            </>
          ) : (
            <>
              {rows.length} rows · {columns.length} columns
            </>
          )}
        </p>

        <div className="flex items-center gap-x-2">
          <button type="button" onClick={handleAddRow} disabled={isLoading} className="py-1.75 px-3 bg-violet-bg text-white rounded-lg font-medium flex items-center gap-x-1">
            <span className="material-symbols-outlined text-[14px]!">add</span>

            <span className="text-[12px] leading-none">Add row</span>
          </button>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setShowColumnsConfig(true);
            }}
            disabled={isLoading}
            className="py-1.75 px-3 bg-violet-bg text-white rounded-lg font-medium flex items-center gap-x-1"
          >
            <span className="material-symbols-outlined text-[14px]!">add</span>

            <span className="text-[12px] leading-none">Add column</span>
          </button>

          {hasSelectedRow && (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button className="py-1.5 px-3 bg-component-bg border border-component-border text-primary rounded-lg font-medium flex items-center gap-x-1">
                    <span className="text-[12px] leading-none">Row Actions</span>

                    <span className="material-symbols-outlined text-[14px]!">keyboard_arrow_down</span>
                  </button>
                }
              />

              <DropdownMenuContent align="end" className="hover:cursor-pointer min-w-45 mt-1">
                <DropdownMenuItem onClick={handleExportSelected} className="flex items-center gap-x-2 mb-1 font-medium text-[14px]! hover:cursor-pointer">
                  <span className="material-symbols-outlined text-[16px]!">download</span>
                  Download selected
                </DropdownMenuItem>

                <DropdownMenuItem onClick={() => setShowDeleteConfirmation(true)} className="flex items-center gap-x-2 font-medium text-[14px]! hover:cursor-pointer">
                  <span className="material-symbols-outlined text-[16px]! text-theme-red!">delete</span>

                  <span className="text-theme-red!">Delete selected</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>

      <div className="w-full flex-1 min-h-0 shadow-theme-shadow">
        <AgGridReact
          ref={gridRef}
          rowSelection={{
            mode: "multiRow",
            checkboxes: true,
            headerCheckbox: true,
          }}
          onSelectionChanged={(params) => {
            const selected = params.api.getSelectedRows().length;

            setHasSelectedRow(selected > 0);
            setSelectedRowsNumber(selected);
          }}
          isRowSelectable={(node) => !node.rowPinned}
          selectionColumnDef={selectionColumnDef}
          theme={agGridTheme}
          rowData={rows}
          columnDefs={gridColumns}
          defaultColDef={defaultColOptions}
          getRowId={(params) => String(params.data.id)}
          getRowClass={(params) => (params.node.rowPinned === "bottom" ? "add-row-pinned" : "")}
          pinnedBottomRowData={columns.length > 0 ? [{ id: "__add_row__" }] : []}
          suppressRowClickSelection={true}
          suppressCellFocus={false}
          undoRedoCellEditing={true}
          suppressMoveWhenColumnDragging={true}
          suppressDragLeaveHidesColumns={true}
          onCellValueChanged={handleEdits}
          animateRows={true}
        />
      </div>
    </div>
  );
};

export default Table;
