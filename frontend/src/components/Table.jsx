import React, { useMemo, useState, useCallback, useRef } from "react";

import { useParams } from "react-router-dom";
import { AgGridReact } from "ag-grid-react";
import { AllCommunityModule, ModuleRegistry, themeQuartz } from "ag-grid-community";

import { useQueryClient, useQuery } from "@tanstack/react-query";
import { fetchDataTables, fetchDataTableRows, fetchAddTableColumn, fetchAddTableRow, fetchUpdateTableRow, fetchDeleteTableRows } from "@/api/automation";

import { toast } from "react-toastify";
import CustomToast from "@/components/CustomToast";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/shadcn/dropdown-menu";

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
  const [isDeletingRows, setIsDeletingRows] = useState(false);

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

    const name = "Test";
    if (!name?.trim()) return;

    const type = "boolean";
    if (type === null) return;

    const normalizedType = normalizeType(type);

    if (columns.some((column) => column.name.toLowerCase() === name.trim().toLowerCase())) {
      toast(<CustomToast type="failed" title="Add Column Failed" message="A column with this name already exists." />);
      return;
    }

    try {
      setIsLoading(true);

      await fetchAddTableColumn(tableIdValue, {
        name: name.trim(),
        type: normalizedType,
      });

      if (normalizedType === "boolean" && rows.length > 0) {
        await Promise.all(
          rows.map((row) =>
            fetchUpdateTableRow(tableIdValue, row.id, {
              [name.trim()]: false,
            })
          )
        );
      }

      await refreshTable();

      toast(<CustomToast type="success" title="Column Added" message="Your new column was added successfully." />);
    } catch (error) {
      console.error("Add column failed:", error);
      toast(<CustomToast type="failed" title="Add Column Failed" message={error.message || "Could not add the column. Please try again."} />);
    } finally {
      setIsLoading(false);
    }
  }, [tableIdValue, columns, rows, isLoading, refreshTable]);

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
      flex: 1,
      filter: true,
      editable: true,
      sortable: true,
      resizable: true,
      minWidth: 150,
      suppressMovable: false,
    }),
    []
  );

  const columnData = useMemo(() => {
    const dynamicColumns = columns.map((column) => {
      const type = normalizeType(column.type);

      const definition = {
        field: column.name,
        headerName: column.name,
        cellClass: "cursor-text",
        unSortIcon: true,
        enableCellChangeFlash: true,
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
        <button type="button" title="Add column" onClick={handleAddColumn} disabled={isLoading} className="flex h-full w-full items-center justify-center text-secondary hover:text-primary disabled:opacity-50">
          <span className="material-symbols-outlined text-[20px]!">add</span>
        </button>
      ),

      cellRenderer: () => null,
    });

    return dynamicColumns;
  }, [columns, handleAddColumn, isLoading]);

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

                <button onClick={handleBulkDelete} disabled={isDeletingRows} className="text-sm! bg-green-bg p-2 text-theme-green font-bold rounded-md cursor-pointer disabled:opacity-50">
                  Proceed
                </button>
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

          <button type="button" onClick={handleAddColumn} disabled={isLoading} className="py-1.75 px-3 bg-violet-bg text-white rounded-lg font-medium flex items-center gap-x-1">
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
          isRowSelectable={(node) => !node.rowPinned}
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
