import React, { useMemo, useRef, useState } from "react";
import { AgGridReact } from "ag-grid-react";
import { AllCommunityModule, ModuleRegistry, themeQuartz } from "ag-grid-community";

import { useQueryClient, useQuery } from "@tanstack/react-query";
import { fetchAllLeads, fetchLeadSources, fetchLeadStatuses, fetchLead } from "@/api/leadData";

import { toast } from "react-toastify";
import CustomToast from "@/components/CustomToast";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/shadcn/dropdown-menu";
import { badgeColors } from "@/data/badgeColor";
import { updateLead } from "../../api/leadData";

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

const Leads = () => {
  const { data: leadSources = [] } = useQuery({ queryKey: ["leadSources"], queryFn: fetchLeadSources });
  const { data: leadStatuses = [] } = useQuery({ queryKey: ["leadStatuses"], queryFn: fetchLeadStatuses });
  const { data: allLeads = [] } = useQuery({ queryKey: ["allLeads"], queryFn: fetchAllLeads });

  const queryClient = useQueryClient();

  const [hasSelectedRow, setHasSelectedRow] = useState(false);
  const [originalRowData, setOriginalRowData] = useState(null);
  const [isDuplicatePhone, setIsDuplicatePhone] = useState(false);
  const [isDuplicateEmail, setIsDuplicateEmail] = useState(false);

  const gridRef = useRef(null);

  const undoRedoCellEditing = true;
  const suppressMoveWhenColumnDragging = true;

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

  const columnData = useMemo(
    () => [
      {
        field: "rowNumber",
        headerName: "",
        editable: false,
        filter: false,
        resizable: false,
        minWidth: 10,
        maxWidth: 200,
        flex: 0,
        cellStyle: {
          color: "var(--theme-text-primary)",
        },
        unSortIcon: true,
        suppressMovable: true,
      },
      {
        field: "leadId",
        headerName: "LEAD ID",
        editable: false,
        filter: false,
        rowDrag: true,
        sortable: false,
      },
      {
        field: "company",
        headerName: "COMPANY",
        cellClass: "cursor-text",
        unSortIcon: true,
        enableCellChangeFlash: true,
      },
      {
        field: "firstName",
        headerName: "FIRST NAME",
        cellStyle: {
          color: "var(--theme-text-primary)",
        },
        cellClass: "cursor-text",
        unSortIcon: true,
        enableCellChangeFlash: true,
      },
      {
        field: "lastName",
        headerName: "LAST NAME",
        cellStyle: {
          color: "var(--theme-text-primary)",
        },
        cellClass: "cursor-text",
        unSortIcon: true,
        enableCellChangeFlash: true,
      },
      {
        field: "email",
        headerName: "EMAIL",
        cellClass: "cursor-text",
        unSortIcon: true,
        enableCellChangeFlash: true,
      },
      {
        field: "number",
        headerName: "PHONE",
        cellClass: "cursor-text",
        sortable: false,
        enableCellChangeFlash: true,
      },
      {
        field: "source",
        headerName: "SOURCE",
        editable: false,
        suppressNavigable: true,
        cellClass: "cursor-pointer",
        sortable: false,
        enableCellChangeFlash: true,
        cellRenderer: (params) => (
          <div className="flex h-full flex-col justify-center">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button className={`py-1.5 px-2 w-fit ${badgeColors[leadSources.find((source) => source.lead_source_id == params.value)?.source_name]?.bg} h-fit rounded-md font-medium flex justify-center items-center gap-x-1`}>
                    <span className={`text-[11px] ${badgeColors[leadSources.find((source) => source.lead_source_id == params.value)?.source_name]?.text} leading-none`}>{leadSources.find((source) => source.lead_source_id === params.value)?.source_name ?? params.value}</span>
                    <span className="material-symbols-outlined text-[10px]! font-bold! text-secondary">unfold_more</span>
                  </button>
                }
              />

              <DropdownMenuContent align="end" className="hover:cursor-pointer">
                {leadSources.map((source) => (
                  <DropdownMenuItem key={source.lead_source_id} onClick={() => params.node.setDataValue("source", source.lead_source_id)} className="hover:cursor-pointer">
                    {source.source_name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      },
      {
        field: "status",
        headerName: "STATUS",
        cellClass: "cursor-pointer",
        editable: false,
        sortable: false,
        enableCellChangeFlash: true,
        cellRenderer: (params) => (
          <div className="flex h-full flex-col justify-center">
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button className={`py-1.5 px-2 w-fit ${badgeColors[leadStatuses.find((status) => status.lead_status_id == params.value)?.status_type]?.bg} h-fit rounded-md font-medium flex justify-center items-center gap-x-1`}>
                    <span className={`text-[11px] ${badgeColors[leadStatuses.find((status) => status.lead_status_id == params.value)?.status_type]?.text} leading-none`}>{leadStatuses.find((status) => status.lead_status_id === params.value)?.status_type ?? params.value}</span>
                    <span className="material-symbols-outlined text-[10px]! font-bold! text-secondary">unfold_more</span>
                  </button>
                }
              />

              <DropdownMenuContent align="end" className="hover:cursor-pointer">
                {leadStatuses.map((status) => (
                  <DropdownMenuItem key={status.lead_status_id} onClick={() => params.node.setDataValue("status", status.lead_status_id)} className="hover:cursor-pointer">
                    {status.status_type}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        ),
      },
      {
        field: "ltv",
        headerName: "LTV",
        cellStyle: {
          color: "var(--theme-text-primary)",
        },
        unSortIcon: true,
        editable: false,
      },
    ],
    [leadSources, leadStatuses]
  );

  const rowData = useMemo(() => {
    return allLeads.map((lead, index) => ({
      rowNumber: index + 1,
      leadId: `L-${lead.lead_id}`,
      company: lead.company_name,
      firstName: lead.first_name,
      lastName: lead.last_name,
      email: lead.email,
      number: lead.phone,
      source: lead.lead_source_id,
      status: lead.lead_status_id,
      // ltv: lead.ltv,
    }));
  }, [allLeads]);

  const handleExportSelected = () => {
    const selectedRows = gridRef.current?.api.getSelectedRows();

    if (!selectedRows?.length) {
      return;
    }

    gridRef.current?.api.exportDataAsCsv({
      fileName: "Leads.csv",
      onlySelected: true,
    });
  };

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function isValidPhone(phone) {
    return /^\+?[1-9]\d{7,14}$/.test(phone.trim());
  }

  function allowSave(lead) {
    const leadId = lead.leadId.replace("L-", "");
    const hasFirstName = lead?.firstName?.trim() ?? "";
    const email = lead?.email?.trim() ?? "";
    const phone = lead?.number?.trim() ?? "";

    const hasContact = email !== "" || phone !== "";
    const validEmail = email === "" || isValidEmail(email);
    const validPhone = phone === "" || isValidPhone(phone);

    const originalLead = allLeads.find((originalLead) => originalLead.lead_id == leadId);
    const nameEdited = (lead.firstName ?? "").toLowerCase() !== (originalLead.first_name ?? "").toLowerCase() || (lead.lastName ?? "").toLowerCase() !== (originalLead.last_name ?? "").toLowerCase();
    const emailEdited = (lead.email ?? "").toLowerCase() !== (originalLead.email ?? "").toLowerCase();
    const phoneEdited = (lead.number ?? "") !== (originalLead.phone ?? "");
    const companyEdited = lead.company != allLeads.find((originalLead) => originalLead.lead_id == leadId).company_name;
    const sourceEdited = lead.source != allLeads.find((originalLead) => originalLead.lead_id == leadId).lead_source_id;
    const statusEdited = lead.status != allLeads.find((originalLead) => originalLead.lead_id == leadId).lead_status_id;
    const isEdited = nameEdited || emailEdited || phoneEdited || companyEdited || sourceEdited || statusEdited;

    return hasFirstName && hasContact && validEmail && validPhone && !isDuplicateEmail && !isDuplicatePhone && isEdited;
  }

  async function handleEdits(params) {
    const leadData = params.data;
    const isUndoRedo = ["undo", "redo"].includes(params.source);
    let original = originalRowData;
    const currentLeadId = leadData.leadId.replace("L-", "");

    if (original == null || original.lead_id != currentLeadId) {
      original = allLeads.find((lead) => lead.lead_id == currentLeadId);
      setOriginalRowData(original);
    }
    if (!isUndoRedo && !allowSave(leadData)) {
      toast(<CustomToast type={"failed"} title="Update Failed" message="Having at least one unique lead identifier value like name and email or phone number necessary." />);
      try {
        let payload = {
          first_name: original.first_name.trim(),
          last_name: original.last_name?.trim() || null,
          company_name: original.company_name?.trim() || null,
          email: original.email?.trim() || null,
          phone: original.phone?.trim() || null,
          lead_source_id: Number(original.lead_source_id),
          lead_status_id: Number(original.lead_status_id),
        };
        await updateLead(original.lead_id, payload);
        params.node.setData({
          rowNumber: params.data.rowNumber,
          leadId: params.data.leadId,
          company: original.company_name,
          firstName: original.first_name,
          lastName: original.last_name,
          email: original.email,
          number: original.phone,
          source: original.lead_source_id,
          status: original.lead_status_id,
        });
        return;
      } catch {
        return;
      }
    }
    try {
      const email = leadData.email?.trim() || null;
      const phone = leadData.number?.trim() || null;
      const params = {
        lead_id: leadData.leadId.replace("L-", ""),
        first_name: leadData.firstName.trim().toLowerCase(),
      };
      const originalLead = await fetchLead(params);
      let payload = {
        first_name: leadData.firstName.trim(),
        last_name: leadData.lastName?.trim() || null,
        company_name: leadData.company?.trim() || null,
        email,
        phone,
        lead_source_id: Number(leadData.source),
        lead_status_id: Number(leadData.status),
      };
      const now = new Date();

      // If original lead is not new and lead is edited to new, overwrite creation date
      if (originalLead.lead_status_id != 1 && leadData.status == 1) {
        payload = { ...payload, created_at: now.toISOString() };
      }
      // If original lead is not returning or retry and lead edited to returning or retry, add repeating date
      if ((leadData.status == 6 || leadData.status == 7) && originalLead.lead_status_id != 6 && originalLead.lead_status_id != 7) {
        payload = { ...payload, repeated_on: now.toISOString() };
      }
      await updateLead(leadData.leadId.replace("L-", ""), payload);

      if (originalLead.lead_status_id != 3 && leadData.status == 3) {
        // setFoundLead(leadData.leadId.replace("L-", ""));
        // setShowRevenueModal(true);
        console.log("lead closed");
      }

      setIsDuplicatePhone(false);
      setIsDuplicateEmail(false);
    } catch (error) {
      if (error.status === 409) {
        if (error.detail === "duplicate_email") {
          setIsDuplicateEmail(true);
          setIsDuplicatePhone(false);
          params.api.undoCellEditing();
          toast(<CustomToast type={"failed"} title="Update Failed" message="Lead could not be updated because a user with same name and email already exists." />);
        }

        if (error.detail === "duplicate_phone") {
          setIsDuplicatePhone(true);
          setIsDuplicateEmail(false);
          params.api.undoCellEditing();
          toast(<CustomToast type={"failed"} title="Update Failed" message="Lead could not be updated because a user with same name and number already exists." />);
        }

        if (error.detail === "duplicate_email_and_phone") {
          setIsDuplicatePhone(true);
          setIsDuplicateEmail(true);
          params.api.undoCellEditing();
          toast(<CustomToast type={"failed"} title="Update Failed" message="Lead could not be updated because a user with same name, email and number already exists." />);
        }

        return;
      }
      toast(<CustomToast type={"failed"} title="Update Failed" message="Lead information could not be updated. Please try again." />);
    }
  }

  return (
    <div className="w-full h-full flex flex-col gap-3">
      <div className="flex gap-x-3 justify-end">
        <button className="py-1.75 px-3 bg-violet-bg text-white rounded-lg font-medium flex items-center gap-x-1">
          <span className="material-symbols-outlined text-[14px]! mb-0.5">person_add</span>
          <span className="text-[12px] leading-none">Add Lead</span>
        </button>

        {hasSelectedRow && (
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button className="py-1.75 px-3 bg-component-bg border border-component-border text-primary rounded-lg font-medium! flex items-center gap-x-1">
                  <span className="text-[12px] leading-none">Row Actions</span>
                  <span className="material-symbols-outlined text-[14px]! w-2.5 leading-none!">keyboard_arrow_down</span>
                </button>
              }
            />
            <DropdownMenuContent align="end" className="hover:cursor-pointer min-w-45 mt-1">
              <DropdownMenuItem onClick={handleExportSelected} className="flex items-center gap-x-2 font-medium text-[14px]! hover:cursor-pointer">
                <span className="material-symbols-outlined text-[16px]!">download</span>
                <span>Download selected</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleExportSelected} className="flex items-center gap-x-2 font-medium text-[14px]! hover:cursor-pointer">
                <span className="material-symbols-outlined text-[16px]!">delete</span>
                <span>Delete selected</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>

      <div className="w-full flex-1 min-h-0">
        <AgGridReact
          ref={gridRef}
          theme={agGridTheme}
          rowData={rowData}
          columnDefs={columnData}
          defaultColDef={defaultColOptions}
          undoRedoCellEditing={undoRedoCellEditing}
          rowSelection={{
            mode: "multiRow",
            checkboxes: true,
            headerCheckbox: true,
          }}
          onSelectionChanged={(params) => {
            setHasSelectedRow(params.api.getSelectedRows().length > 0);
          }}
          onFirstDataRendered={(params) => {
            params.api.autoSizeColumns(["rowNumber"]);
          }}
          suppressMoveWhenColumnDragging={suppressMoveWhenColumnDragging}
          suppressDragLeaveHidesColumns={true}
          rowDragManaged={true}
          onCellValueChanged={(params) => {
            handleEdits(params);
          }}
        />
      </div>
    </div>
  );
};

export default Leads;
