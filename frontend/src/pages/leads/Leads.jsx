import React, { useMemo, useRef, useState, useEffect } from "react";
import { AgGridReact } from "ag-grid-react";
import { AllCommunityModule, ModuleRegistry, themeQuartz } from "ag-grid-community";

import { useQueryClient, useQuery } from "@tanstack/react-query";
import { fetchAllLeads, fetchLeadSources, fetchLeadStatuses, fetchLead, bulkDeleteLeads, updateLead, addRevenue, addLead } from "@/api/leadData";
import { fetchUser } from "../../api/userDetails";

import { toast } from "react-toastify";
import CustomToast from "@/components/CustomToast";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/shadcn/dropdown-menu";
import { Combobox, ComboboxChips, ComboboxChipsInput, ComboboxContent, ComboboxItem, ComboboxList, ComboboxValue, useComboboxAnchor } from "@/components/shadcn/combobox";
import { badgeColors } from "@/data/badgeColor";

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
  const { data: userDetail } = useQuery({ queryKey: ["userDetails"], queryFn: fetchUser });
  const { data: leadSources = [] } = useQuery({ queryKey: ["leadSources"], queryFn: fetchLeadSources });
  const { data: leadStatuses = [] } = useQuery({ queryKey: ["leadStatuses"], queryFn: fetchLeadStatuses });
  const { data: allLeads = [], isLoading: leadsLoading, isError: leadsError } = useQuery({ queryKey: ["allLeads"], queryFn: fetchAllLeads });

  const queryClient = useQueryClient();

  const [hasSelectedRow, setHasSelectedRow] = useState(false);
  const [selectedRowsNumber, setSelectedRowsNumber] = useState(0);
  const [originalRowData, setOriginalRowData] = useState(null);
  const [isDuplicatePhone, setIsDuplicatePhone] = useState(false);
  const [isDuplicateEmail, setIsDuplicateEmail] = useState(false);
  const [deleteSelectedLeads, setDeleteSelectedLeads] = useState([false, false]);
  const [foundLead, setFoundLead] = useState(null);
  const [showRevenueModal, setShowRevenueModal] = useState(false);
  const [leadRevenue, setLeadRevenue] = useState("");
  const [toggleAddLead, setToggleAddLead] = useState(false);
  const [toggleBulkAdd, setToggleBulkAdd] = useState(false); //change to true when want to allow bulk add
  const [newLead, setNewLead] = useState(null);
  const [viewLead, setViewLead] = useState(false);
  const [isSmallHeight, setIsSmallHeight] = useState(() => window.innerHeight < 736);
  const [isSmallWidth, setIsSmallWidth] = useState(() => window.innerWidth < 736);

  const gridRef = useRef(null);
  const sourceAnchor = useComboboxAnchor();
  const statusAnchor = useComboboxAnchor();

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
        cellRenderer: (params) => (
          <div className="relative group">
            {params.value}
            <button
              onClick={(e) => {
                e.stopPropagation();
                setViewLead(true);
              }}
              className="cursor-pointer hidden view-btn"
            >
              <span className="material-symbols-outlined absolute top-1/2 -right-2.25 mt-px -translate-y-1/2 text-[11px]! text-secondary">visibility</span>
            </button>
          </div>
        ),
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

  const formatRevenue = (amount, locale, currency) => {
    if (amount == null || amount == 0) return "";

    return new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      notation: "compact",
      maximumFractionDigits: 2,
    }).format(amount);
  };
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
      ltv: formatRevenue(lead.ltv, `en-${lead.locale}`, lead.currency),
    }));
  }, [allLeads]);

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function isValidPhone(phone) {
    return /^\+?[1-9]\d{7,14}$/.test(phone.trim());
  }

  function allowSave(lead) {
    const hasFirstName = !!lead?.firstName?.trim();
    const email = lead?.email?.trim() ?? "";
    const phone = lead?.number?.trim() ?? "";

    const hasContact = email !== "" || phone !== "";
    const validEmail = email === "" || isValidEmail(email);
    const validPhone = phone === "" || isValidPhone(phone);

    return hasFirstName && hasContact && validEmail && validPhone && !isDuplicateEmail && !isDuplicatePhone;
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
        setFoundLead(currentLeadId);
        setShowRevenueModal(true);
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

  async function handleAddLead() {
    if (!allowSave(newLead)) return;
    let payload = {
      first_name: newLead.firstName.charAt(0).toUpperCase() + newLead.firstName.slice(1).toLowerCase(),
      last_name: newLead.lastName ? newLead.lastName.charAt(0).toUpperCase() + newLead.lastName.slice(1).toLowerCase() : null,
      email: newLead.email?.toLowerCase().trim() || null,
      phone: newLead.number?.trim() || null,
      company_name: newLead.company?.trim() || null,
      lead_source_id: newLead.lead_source_id,
      lead_status_id: newLead.lead_status_id,
    };
    const now = new Date();
    try {
      // If lead added as returning or retry, add repeat date as well
      if (payload.lead_status_id == 6 || payload.lead_status_id == 7) {
        payload = { ...payload, repeated_on: now.toISOString() };
      }
      const leadId = await addLead(payload);
      setNewLead(null);
      setToggleAddLead(false);

      // If lead added as closed, show revenue modal
      if (payload.lead_status_id == 3) {
        setFoundLead(leadId);
        setShowRevenueModal(true);
      }
      await queryClient.invalidateQueries({ queryKey: ["allLeads"] });
      toast(<CustomToast type={"success"} title="Lead Added" message="Lead was added successfully." />);
    } catch (error) {
      if (error.status !== 409 || !["duplicate_email", "duplicate_phone", "duplicate_email_and_phone"].includes(error.detail)) {
        console.error("Add lead failed:", error);
        console.error("Error response:", error.response?.data);
        console.error("Error status:", error.status ?? error.response?.status);
        console.error("Error detail:", error.detail ?? error.response?.data?.detail);
        toast(<CustomToast type={"failed"} title="Add Failed" message="Lead could not be added. Please try again." />);
      } else {
        let params = {
          lead_id: null,
          first_name: payload.first_name,
        };

        if (error.detail === "duplicate_email") {
          params.email = payload.email;
        }

        if (error.detail === "duplicate_phone") {
          params.phone = payload.phone;
        }

        if (error.detail === "duplicate_email_and_phone") {
          params.email = payload.email;
          params.phone = payload.phone;
        }

        const lead = await fetchLead(params);
        if (!lead) {
          toast(<CustomToast type={"failed"} title="Add Failed" message="Lead could not be added. Please try again." />);
          return;
        }
        const now = new Date();
        let updatePayload = { ...payload, last_name: payload.last_name ?? lead?.last_name, email: payload.email ?? lead?.email, phone: payload.phone ?? lead?.phone, company_name: payload.company_name ?? lead?.company_name };

        // Changing lead creation or repetition date based on previous status and current status
        if (lead.lead_status_id == 3 || lead.lead_status_id == 4) {
          if (payload.lead_status_id == 1) {
            updatePayload.lead_status_id = lead.lead_status_id == 3 ? 7 : 6;
            updatePayload.repeated_on = now.toISOString();
          } else {
            updatePayload.repeated_on = now.toISOString();
          }
        } else if (payload.lead_status_id == 1) {
          updatePayload.created_at = now.toISOString();
        } else if (payload.lead_status_id == 6 || payload.lead_status_id == 7) {
          updatePayload.repeated_on = now.toISOString();
        } else {
          updatePayload.created_at = now.toISOString();
        }
        await updateLead(lead.lead_id, updatePayload);
        setNewLead(null);
        setToggleAddLead(false);
        await queryClient.invalidateQueries({ queryKey: ["recentLeads"] });
        await queryClient.invalidateQueries({ queryKey: ["dashboardData"] });
        toast(<CustomToast type={"success"} title="Lead Added" message="Lead was added successfully." />);

        // If lead set to closed, show revenue adding modal
        if (lead.lead_status_id != 3 && payload.lead_status_id == 3) {
          setFoundLead(lead.lead_id);
          setShowRevenueModal(true);
        }
      }
    }
  }

  async function handleAddRevenue() {
    const payload = {
      lead_id: foundLead,
      amount: leadRevenue.trim() == "" ? null : leadRevenue.trim(),
    };

    try {
      await addRevenue(payload);
      await queryClient.invalidateQueries({ queryKey: ["allLeads"] });

      if (leadRevenue.trim() !== "") {
        toast(<CustomToast type={"success"} title="Revenue Added" message="Revenue was added successfully." />);
      }
    } catch (error) {
      toast(<CustomToast type={"failed"} title="Add failed" message="Revenue could not be added. Please try again." />);
    }
  }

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

  useEffect(() => {
    setNewLead({ ...newLead, lead_source_id: 1, lead_status_id: 1 });
  }, [toggleAddLead]);

  useEffect(() => {
    if (deleteSelectedLeads[1] == true) {
      handleBulkDelete();
      setDeleteSelectedLeads([false, false]);
    }
  }, [deleteSelectedLeads]);

  async function handleBulkDelete() {
    const selectedRows = gridRef.current?.api.getSelectedRows();
    if (!selectedRows?.length) {
      return;
    }
    const leadIds = selectedRows.map((lead) => Number(lead.leadId.replace("L-", "")));
    try {
      const body = await bulkDeleteLeads({
        leadId: leadIds,
      });
      await queryClient.invalidateQueries({
        queryKey: ["allLeads"],
      });
    } catch (error) {
      console.error("Bulk delete failed:", error);
    }
  }

  window.addEventListener("resize", () => {
    if (window.innerHeight < 736) {
      setIsSmallHeight(true);
    } else {
      setIsSmallHeight(false);
    }
    if (window.innerWidth < 1020) {
      setIsSmallWidth(true);
    } else {
      setIsSmallWidth(false);
    }
  });
  useEffect(() => {
    const handleWindowClick = () => {
      if (viewLead == true) {
        setViewLead(false);
      }
      if (deleteSelectedLeads[0] == true) {
        setDeleteSelectedLeads([false, false]);
      }
      if (showRevenueModal == true) {
        setShowRevenueModal(false), setLeadRevenue(""), setFoundLead(null);
      }
      if (toggleAddLead == true) {
        setIsDuplicateEmail(false), setIsDuplicatePhone(false), setToggleAddLead(false), setNewLead(null), setToggleBulkAdd(false);
      }
    };
    window.addEventListener("click", handleWindowClick);

    return () => {
      window.removeEventListener("click", handleWindowClick);
    };
  }, [viewLead, deleteSelectedLeads, showRevenueModal, toggleAddLead]);

  if (leadsLoading) {
    return (
      <div className="absolute top-1/2 left-1/2 -translate-1/2">
        <span className="material-symbols-outlined animate-spin text-[40px]! text-theme-purple font-bold!">progress_activity</span>
      </div>
    );
  }
  if (leadsError) {
    return (
      <div className="dashboard-error flex h-full my-auto items-center justify-center">
        <p className="text-secondary text-sm">Failed to load lead data. Please try again.</p>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col gap-3 relative">
      {deleteSelectedLeads[0] == true && (
        <div className="fixed h-screen w-screen top-0 left-0 backdrop-blur-xs z-999 px-5">
          <div className="w-full h-full flex justify-center items-center">
            <div onClick={(e) => e.stopPropagation()} className="bg-component-bg max-w-100 border border-component-border rounded-xl overflow-hidden shadow-theme-shadow">
              <div className="py-4 px-3 border-b border-component-border">
                <h3 className="font-bold text-primary text-[16px] mb-1">Are you absolutely sure?</h3>
                <p className="text-secondary text-[13px]">This action cannot be undone. This will permanently delete the lead from our servers.</p>
              </div>
              <div className="py-4 px-3 flex gap-x-2 justify-end">
                <button onClick={() => setDeleteSelectedLeads([false, false])} className="text-sm! bg-red-bg p-2 text-theme-red font-bold rounded-md cursor-pointer">
                  Cancel
                </button>
                <button onClick={() => setDeleteSelectedLeads([false, true])} className="text-sm! bg-green-bg p-2 text-theme-green font-bold rounded-md cursor-pointer">
                  Proceed
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {showRevenueModal && (
        <div className="fixed h-screen w-screen top-0 left-0 backdrop-blur-xs z-999 px-5">
          <div className="w-full h-full flex justify-center items-center">
            <div onClick={(e) => e.stopPropagation()} className="bg-input-bg w-full max-w-130 border border-component-border rounded-xl overflow-hidden shadow-theme-shadow">
              <div className="py-4 px-3 border-b border-component-border">
                <h3 className="font-bold text-primary text-[16px] mb-1">Add Revenue</h3>
                <div className="relative">
                  <label htmlFor="revenue" className="block text-primary font-bold mb-1 text-[14px]"></label>
                  <input type="number" id="revenue" className="bg-input-bg w-full border border-component-border p-2 focus:border-violet-bg outline-none text-primary rounded-md pr-8" placeholder="$ " value={leadRevenue} onChange={(e) => setLeadRevenue(e.target.value)} />
                  <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary!">edit</span>
                </div>
              </div>
              <div className="py-4 px-3 flex gap-x-2 justify-end">
                <button
                  onClick={() => {
                    setShowRevenueModal(false), setLeadRevenue(""), setFoundLead(null);
                  }}
                  className="text-sm! bg-red-bg p-2 text-theme-red font-bold rounded-md cursor-pointer"
                >
                  Add Later
                </button>
                <button
                  onClick={() => {
                    handleAddRevenue(), setShowRevenueModal(false), setLeadRevenue(""), setFoundLead(null);
                  }}
                  className="text-sm! bg-green-bg p-2 px-6.5 text-theme-green font-bold rounded-md cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {toggleAddLead && (
        <div className="fixed h-screen w-screen top-0 left-0 backdrop-blur-xs z-999 px-5">
          <div className={`w-full h-full py-10 flex justify-center ${isSmallHeight ? "items-start" : "items-center"}`}>
            <div onClick={(e) => e.stopPropagation()} className="bg-input-bg relative w-full max-w-150 border border-component-border rounded-xl overflow-hidden overflow-y-auto shadow-theme-shadow">
              <div className="py-8 px-5 border-b border-component-border">
                {toggleBulkAdd ? (
                  <div className="grid grid-cols-2 gap-x-5 max-md:grid-cols-1 p-2 min-h-60">
                    <div className="relative border border-component-border rounded-lg flex items-center justify-center">
                      <input type="file" className="h-full w-full opacity-0 z-1 cursor-pointer" />
                      <div className="absolute top-1/2 left-1/2 -translate-1/2 z-0 flex flex-col items-center justify-center gap-y-2">
                        <span className="material-symbols-outlined text-secondary text-[40px]! block">upload_file</span>
                        <p className="text-secondary text-[14px]">Import CSV</p>
                      </div>
                    </div>
                    <button onClick={() => setToggleBulkAdd(false)} className="relative border border-component-border rounded-lg flex items-center justify-center cursor-pointer">
                      <div className="absolute top-1/2 left-1/2 -translate-1/2 z-1 flex flex-col items-center justify-center gap-y-2">
                        <span className="material-symbols-outlined text-secondary text-[35px]! block">edit</span>
                        <p className="text-secondary text-[14px]">Add manually</p>
                      </div>
                    </button>
                  </div>
                ) : (
                  <form className="grid grid-cols-2 gap-x-3 gap-y-4 max-sm:grid-cols-1">
                    <div>
                      <div className="relative">
                        <label htmlFor="firstName" className="block text-primary font-bold mb-1 text-[14px]">
                          First Name
                        </label>
                        <input type="text" id="firstName" className={`bg-input-bg w-full border border-component-border p-2 text-primary rounded-md pr-8 ${!isDuplicateEmail && !isDuplicatePhone && newLead?.firstName?.trim() != "" ? "focus:border-violet-bg" : ""} ${newLead?.firstName?.trim() == "" || isDuplicateEmail || isDuplicatePhone ? "outline-theme-red outline-1" : "outline-none"} text-[14px]!`} placeholder="John" onChange={(e) => (setNewLead({ ...newLead, firstName: e.target.value }), setIsDuplicateEmail(false), setIsDuplicatePhone(false))} />
                        <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary!">edit</span>
                      </div>
                      {newLead?.firstName?.trim() == "" && (
                        <p className="text-[10px] flex items-center gap-x-1 leading-none text-theme-red my-2">
                          <span className="material-symbols-outlined text-[12px]! mb-0.5">info</span>First name is required
                        </p>
                      )}
                    </div>
                    <div>
                      <div className="relative">
                        <label htmlFor="lastName" className="block text-primary font-bold mb-1 text-[14px]">
                          Last Name
                        </label>
                        <input type="text" id="lastName" className={`bg-input-bg w-full border border-component-border p-2 pr-8 focus:border-violet-bg text-primary rounded-md outline-none text-[14px]!`} placeholder="Doe" onChange={(e) => setNewLead({ ...newLead, lastName: e.target.value })} />
                        <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary!">edit</span>
                      </div>
                    </div>

                    <div>
                      <div className="relative">
                        <label htmlFor="email" className="block text-primary font-bold mb-1 text-[14px]">
                          Email
                        </label>
                        <input
                          type="email"
                          id="email"
                          className={`bg-input-bg w-full border border-component-border p-2 pr-8 ${!isDuplicateEmail && newLead?.number?.trim() != "" && newLead?.email?.trim() != "" ? "focus:border-violet-bg" : ""} text-primary rounded-md ${(newLead?.email?.trim() == "" && newLead?.number?.trim() == "") || isDuplicateEmail ? "outline-theme-red outline-1" : "outline-none"} text-[14px]!`}
                          placeholder="johndoe@gmail.com"
                          onChange={(e) => {
                            setNewLead({ ...newLead, email: e.target.value }), setIsDuplicateEmail(false);
                          }}
                        />
                        <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary!">edit</span>
                      </div>
                      {newLead?.email?.trim() == "" && newLead?.number?.trim() == "" && (
                        <p className="text-[10px] flex items-center gap-x-1 leading-none text-theme-red mt-2">
                          <span className="material-symbols-outlined text-[12px]! mb-0.5">info</span>
                          <span>Email or phone number is required</span>
                        </p>
                      )}
                    </div>
                    <div>
                      <div className="relative">
                        <label htmlFor="phone" className="block text-primary font-bold mb-1 text-[14px]">
                          Phone
                        </label>
                        <input
                          type="tel"
                          id="phone"
                          className={`bg-input-bg w-full border border-component-border p-2 pr-8 ${!isDuplicatePhone && newLead?.number?.trim() != "" && newLead?.email?.trim() != "" ? "focus:border-violet-bg" : ""} text-primary rounded-md ${(newLead?.number?.trim() == "" && newLead?.email?.trim() == "") || isDuplicatePhone ? "outline-theme-red outline-1" : "outline-none"} text-[14px]!`}
                          placeholder="999999999"
                          onChange={(e) => {
                            setNewLead({ ...newLead, number: e.target.value }), setIsDuplicatePhone(false);
                          }}
                        />
                        <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary!">edit</span>
                      </div>
                    </div>

                    {(isDuplicateEmail || isDuplicatePhone) && (
                      <p className="text-[13px] col-span-2 flex items-center gap-x-1 leading-none text-theme-red max-sm:col-span-1">
                        <span className="material-symbols-outlined text-[12px]! mt-px">info</span>
                        {isDuplicateEmail && !isDuplicatePhone && <span className="text-wrap mt-0.5"> Another lead with same name and email already exists.</span>}
                        {!isDuplicateEmail && isDuplicatePhone && <span className="text-wrap mt-0.5"> Another lead with same name and phone number already exists.</span>}
                        {isDuplicateEmail && isDuplicatePhone && <span className="text-wrap mt-0.5"> Another lead with same name, email and phone number already exists.</span>}
                      </p>
                    )}

                    <div className="col-span-2 relative max-sm:col-span-1">
                      <label htmlFor="companyName" className="block text-primary font-bold mb-1 text-[14px]">
                        Company Name
                      </label>
                      <input type="text" id="CompanyName" className={`bg-input-bg w-full border border-component-border p-2 pr-8 focus:border-violet-bg text-primary rounded-md outline-none text-[14px]!`} placeholder={userDetail.company} onChange={(e) => setNewLead({ ...newLead, company: e.target.value })} />
                      <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary!">edit</span>
                    </div>

                    <div>
                      <label htmlFor="source" className="block text-primary font-bold mb-1 text-[14px]">
                        Source
                      </label>

                      <Combobox id="source" autoHighlight items={leadSources} value={newLead?.lead_source_id} onValueChange={(value) => setNewLead((prev) => (prev ? { ...prev, lead_source_id: value } : prev))}>
                        <ComboboxChips ref={sourceAnchor}>
                          <ComboboxValue>
                            <>
                              {(() => {
                                const sourceName = leadSources.find((source) => source.lead_source_id == newLead?.lead_source_id)?.source_name;

                                const colors = badgeColors[sourceName] ?? {};

                                return (
                                  <div className={`py-1.5 px-2 w-fit ${colors.bg ?? ""} rounded-md font-medium flex items-center gap-x-1`}>
                                    <span className={`text-[11px] ${colors.text ?? ""} leading-none`}>{sourceName ?? "Select source"}</span>
                                  </div>
                                );
                              })()}

                              <ComboboxChipsInput hidden />
                            </>
                          </ComboboxValue>

                          <span className="material-symbols-outlined font-medium! text-[22px]! text-secondary">keyboard_arrow_down</span>
                        </ComboboxChips>

                        <ComboboxContent anchor={sourceAnchor}>
                          <ComboboxList>
                            {leadSources.map((source) => (
                              <ComboboxItem key={source.lead_source_id} value={source.lead_source_id}>
                                {source.source_name}
                              </ComboboxItem>
                            ))}
                          </ComboboxList>
                        </ComboboxContent>
                      </Combobox>
                    </div>
                    <div>
                      <label htmlFor="status" className="block text-primary font-bold mb-1 text-[14px]">
                        Status
                      </label>

                      <Combobox id="status" autoHighlight items={leadStatuses} value={newLead?.lead_status_id} onValueChange={(value) => setNewLead((prev) => (prev ? { ...prev, lead_status_id: value } : prev))}>
                        <ComboboxChips ref={statusAnchor}>
                          <ComboboxValue>
                            <>
                              {(() => {
                                const statusType = leadStatuses.find((status) => status.lead_status_id == newLead?.lead_status_id)?.status_type;

                                const colors = badgeColors[statusType] ?? {};

                                return (
                                  <div className={`py-1.5 px-2 w-fit ${colors.bg ?? ""} rounded-md font-medium flex items-center gap-x-1`}>
                                    <span className={`text-[11px] ${colors.text ?? ""} leading-none`}>{statusType ?? "Select status"}</span>
                                  </div>
                                );
                              })()}

                              <ComboboxChipsInput hidden />
                            </>
                          </ComboboxValue>

                          <span className="material-symbols-outlined font-medium! text-[22px]! text-secondary">keyboard_arrow_down</span>
                        </ComboboxChips>

                        <ComboboxContent anchor={statusAnchor}>
                          <ComboboxList>
                            {leadStatuses.map((status) => (
                              <ComboboxItem key={status.lead_status_id} value={status.lead_status_id}>
                                {status.status_type}
                              </ComboboxItem>
                            ))}
                          </ComboboxList>
                        </ComboboxContent>
                      </Combobox>
                    </div>
                  </form>
                )}
              </div>
              <div className="p-4">
                <div className="flex gap-x-2 justify-end">
                  <button
                    onClick={() => {
                      setIsDuplicateEmail(false), setIsDuplicatePhone(false), setToggleAddLead(false), setNewLead(null), setToggleBulkAdd(false); //Make toggle bulk add true when wanting bulk add feature
                    }}
                    className="text-primary! absolute top-2 right-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                  {toggleBulkAdd ? (
                    <button disabled className="text-sm! min-w-18 bg-green-bg p-2 text-theme-green font-bold rounded-md cursor-pointer disabled:cursor-not-allowed!">
                      Import
                    </button>
                  ) : (
                    <button disabled={allowSave(newLead) ? false : true} onClick={() => handleAddLead()} className="text-sm! min-w-18 bg-green-bg p-2 text-theme-green font-bold rounded-md cursor-pointer disabled:cursor-not-allowed!">
                      Add
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <div className="flex gap-x-3 items-end justify-between max-md:flex-wrap-reverse">
        <p className="text-secondary text-[11px] pl-1 max-md:w-full max-md:mt-3 max-md:px-0">
          {hasSelectedRow ? (
            <>
              {selectedRowsNumber} of {allLeads.length} leads selected
            </>
          ) : (
            <>{allLeads.length} total leads</>
          )}
        </p>
        <div className="flex gap-x-3">
          <button
            onClick={(e) => {
              e.stopPropagation();
              setToggleAddLead(true);
            }}
            className="py-1.75 px-3 bg-violet-bg text-white rounded-lg font-medium flex items-center gap-x-1"
          >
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
                <DropdownMenuItem onClick={handleExportSelected} className="flex items-center gap-x-2 mb-1 font-medium text-[14px]! hover:cursor-pointer">
                  <span className="material-symbols-outlined text-[16px]!">download</span>
                  <span>Download selected</span>
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() => {
                    setTimeout(() => {
                      setDeleteSelectedLeads([true, false]);
                    }, 0);
                  }}
                  className="flex items-center gap-x-2 font-medium text-[14px]! hover:bg-red-bg! hover:cursor-pointer"
                >
                  <span className="material-symbols-outlined text-[16px]! text-theme-red!">delete</span>
                  <span className="text-theme-red!">Delete selected</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
      {viewLead && <div className="fixed top-0 left-0 z-999 transition-all duration-300 ease-in-out w-screen h-screen backdrop-blur-xs"></div>}
      <div onClick={(e) => e.stopPropagation()} className={`fixed top-0 transition-all duration-300 ease-in-out ${viewLead ? "right-0" : "right-[-100vw]"} ${isSmallWidth ? "w-1/2" : "w-1/3"} h-screen bg-component-bg border border-component-border z-999`}>
        <div className="p-5">
          <h2 className="text-primary bg-bold text-[20px]">Lead Data</h2>
        </div>
      </div>

      <div className="w-full flex-1 min-h-0 shadow-theme-shadow">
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
            setSelectedRowsNumber(params.api.getSelectedRows().length);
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
