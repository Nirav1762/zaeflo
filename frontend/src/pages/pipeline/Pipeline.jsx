import React, { useMemo, useState, useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { DndContext, closestCorners, useDroppable, DragOverlay } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { fetchAllLeads, fetchLeadStatuses, fetchLeadSources, updateLead, fetchLead, addRevenue, addLead } from "@/api/leadData";
import { fetchUser } from "../../api/userDetails";
import { badgeColors } from "@/data/badgeColor";
import CustomToast from "../../components/CustomToast";

import { Combobox, ComboboxChips, ComboboxChipsInput, ComboboxContent, ComboboxItem, ComboboxList, ComboboxValue, useComboboxAnchor } from "@/components/shadcn/combobox";

const EMPTY_ARRAY = [];

const PIPELINE_COLUMNS = [
  {
    key: "new",
    label: "New",
    dot: "bg-theme-green",
    bg: "bg-green-bg",
    text: "text-theme-green",
  },
  {
    key: "follow up",
    label: "Follow Up",
    dot: "bg-theme-purple",
    bg: "bg-purple-bg",
    text: "text-theme-purple",
  },
  {
    key: "closed",
    label: "Closed",
    dot: "bg-theme-orange",
    bg: "bg-orange-bg",
    text: "text-theme-orange",
  },
  {
    key: "lost",
    label: "Lost",
    dot: "bg-theme-red",
    bg: "bg-red-bg",
    text: "text-theme-red",
  },
];

const normalizeStatus = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase();

const formatRevenue = (amount, locale, currency) => {
  if (!locale || !currency) return String(amount);

  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(amount);
};

const formatDate = (date, locale) => {
  if (!date) return "";

  const parsedDate = new Date(date);
  if (Number.isNaN(parsedDate.getTime())) return "";

  return parsedDate.toLocaleDateString(locale, {
    day: "numeric",
    month: "short",
  });
};

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function isValidPhone(phone) {
  return /^\+?[1-9]\d{7,14}$/.test(phone.trim());
}

function LeadCardContent({ lead, sourceName, onEdit }) {
  const sourceColors = badgeColors[sourceName] ?? {};

  return (
    <div className="w-full group min-w-0 bg-component-bg border border-component-border rounded-xl p-3 hover:border-violet-bg transition-colors relative">
      <button
        type="button"
        onPointerDown={(e) => e.stopPropagation()}
        onClick={(e) => {
          e.stopPropagation();
          onEdit?.(lead);
        }}
        className="absolute top-2 right-3 z-10 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
      >
        <span className="material-symbols-outlined text-[13px]! text-secondary">edit</span>
      </button>

      <div className="flex items-start justify-between gap-2 min-w-0">
        <div className="min-w-0">
          <p className="text-primary text-[12px] font-semibold truncate">{`${lead.first_name} ${lead.last_name ? lead.last_name : ""}`}</p>

          <p className="text-secondary text-[10px] mt-0.5 truncate">{lead.company_name || "—"}</p>
        </div>
      </div>

      <div className="mt-3 flex flex-col gap-1.5">
        {lead.email && (
          <div className="flex items-center gap-2 min-w-0">
            <span className="material-symbols-outlined text-secondary text-[12px]!">mail</span>
            <span className="text-secondary text-[10px] truncate">{lead.email}</span>
          </div>
        )}

        {lead.phone && (
          <div className="flex items-center gap-2 min-w-0">
            <span className="material-symbols-outlined text-secondary text-[12px]!">call</span>
            <span className="text-secondary text-[10px] truncate">{lead.phone}</span>
          </div>
        )}
      </div>

      <div className="border-t border-component-border mt-3 pt-2.5 flex items-center justify-between gap-2">
        <div className={`rounded-md px-1.5 py-1 flex items-center gap-1 min-w-0 ${sourceColors.bg || "bg-button-bg"}`}>
          <span className={`text-[10px] leading-none truncate ${sourceColors.text || "text-secondary"}`}>{sourceName || "Unknown"}</span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {lead.created_at && (
            <span className="text-secondary text-[9px] flex items-center gap-1">
              <span className="material-symbols-outlined text-[11px]!">calendar_today</span>
              {formatDate(lead.created_at, `en-${lead.locale}`)}
            </span>
          )}

          <span className="text-primary text-[10px] font-semibold whitespace-nowrap">{formatRevenue(lead.current_value, `en-${lead.locale}`, lead.currency)}</span>
        </div>
      </div>
    </div>
  );
}

function LeadCard({ lead, sourceName, onEdit }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: `lead-${lead.lead_id}`,
    data: {
      type: "lead",
      lead,
      statusId: lead.lead_status_id,
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="w-full min-w-0 cursor-grab active:cursor-grabbing">
      <LeadCardContent lead={lead} sourceName={sourceName} onEdit={onEdit} />
    </div>
  );
}

function PipelineColumn({ column, status, leads, leadSources, onEdit }) {
  const { setNodeRef, isOver } = useDroppable({
    id: `column-${column.key}`,
    data: {
      type: "column",
      statusId: status.lead_status_id,
    },
  });

  const totalValue = leads.reduce((total, lead) => total + (Number(lead.current_value) || 0), 0);
  const firstLead = leads[0];

  return (
    <section ref={setNodeRef} className={`min-w-0 min-h-0 h-full flex flex-col overflow-hidden bg-input-bg border rounded-xl p-2.5 transition-colors ${isOver ? "border-violet-bg bg-hover-bg" : "border-component-border"}`}>
      <div className="flex items-center justify-between gap-2 px-0.5 mb-3 shrink-0">
        <div className="flex items-center gap-2 min-w-0">
          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${column.dot}`} />

          <h3 className="text-primary text-[11px] font-semibold whitespace-nowrap">{column.label}</h3>

          <span className={`text-[9px] ${column.text} ${column.bg} rounded-full px-1.5 py-0.5`}>{leads.length}</span>
        </div>

        <span className="text-secondary text-[9px] whitespace-nowrap">{formatRevenue(totalValue, `en-${firstLead?.locale}`, firstLead?.currency)}</span>
      </div>

      <SortableContext items={leads.map((lead) => `lead-${lead.lead_id}`)} strategy={verticalListSortingStrategy}>
        <div className="flex flex-col gap-2 flex-1 min-h-0 overflow-y-auto overflow-x-hidden">
          {leads.map((lead) => {
            const source = leadSources.find((item) => item.lead_source_id == lead.lead_source_id);

            return <LeadCard key={lead.lead_id} lead={lead} sourceName={source?.source_name} onEdit={onEdit} />;
          })}

          {leads.length === 0 && (
            <div className="flex-1 min-h-30 rounded-lg border border-dashed border-component-border flex items-center justify-center">
              <p className="text-secondary text-[10px]">Drop leads here</p>
            </div>
          )}
        </div>
      </SortableContext>
    </section>
  );
}

export default function Pipeline() {
  const queryClient = useQueryClient();
  const sourceAnchor = useComboboxAnchor();
  const statusAnchor = useComboboxAnchor();

  const pipelineRef = useRef(null);

  const [pipelineHeight, setPipelineHeight] = useState(null);
  const [activeLead, setActiveLead] = useState(null);
  const [activeCardWidth, setActiveCardWidth] = useState(null);
  const [orderedLeads, setOrderedLeads] = useState([]);
  const [toggleAddLead, setToggleAddLead] = useState(false);
  const [newLead, setNewLead] = useState(null);
  const [viewLead, setViewLead] = useState(false);
  const [showRevenueModal, setShowRevenueModal] = useState(false);
  const [leadRevenue, setLeadRevenue] = useState("");
  const [foundLead, setFoundLead] = useState(null);
  const [editedLead, setEditedLead] = useState(null);
  const [isDuplicatePhone, setIsDuplicatePhone] = useState(false);
  const [isDuplicateEmail, setIsDuplicateEmail] = useState(false);
  const [blockSave, setBlockSave] = useState(false);
  const [isSmallHeight, setIsSmallHeight] = useState(() => window.innerHeight < 736);

  const { data: userDetail } = useQuery({ queryKey: ["userDetails"], queryFn: fetchUser });
  const { data: allLeads = EMPTY_ARRAY, isLoading: leadsLoading, isError: leadsError } = useQuery({ queryKey: ["allLeads"], queryFn: fetchAllLeads });
  const { data: leadStatuses = EMPTY_ARRAY, isLoading: statusesLoading, isError: statusError } = useQuery({ queryKey: ["leadStatuses"], queryFn: fetchLeadStatuses });
  const { data: leadSources = EMPTY_ARRAY } = useQuery({ queryKey: ["leadSources"], queryFn: fetchLeadSources });

  function allowSave(lead) {
    const hasFirstName = lead?.first_name?.trim() !== "";
    const email = lead?.email?.trim() ?? "";
    const phone = lead?.phone?.trim() ?? "";

    const hasContact = email !== "" || phone !== "";
    const validEmail = email === "" || isValidEmail(email);
    const validPhone = phone === "" || isValidPhone(phone);

    let isAdded;
    let isEdited = false;

    if (lead?.lead_id) {
      const originalLead = allLeads.find((originalLead) => originalLead.lead_id === lead.lead_id);

      if (!originalLead) return false;

      const nameEdited = (lead.first_name ?? "").toLowerCase() !== (originalLead.first_name ?? "").toLowerCase() || (lead.last_name ?? "").toLowerCase() !== (originalLead.last_name ?? "").toLowerCase();

      const emailEdited = (lead.email ?? "").toLowerCase() !== (originalLead.email ?? "").toLowerCase();

      const phoneEdited = (lead.phone ?? "") !== (originalLead.phone ?? "");

      const companyEdited = lead.company_name != originalLead.company_name;

      const sourceEdited = lead.lead_source_id != originalLead.lead_source_id;

      const statusEdited = lead.lead_status_id != originalLead.lead_status_id;

      isEdited = nameEdited || emailEdited || phoneEdited || companyEdited || sourceEdited || statusEdited;
    } else {
      isAdded = true;
    }

    return hasFirstName && hasContact && validEmail && validPhone && !isDuplicateEmail && !isDuplicatePhone && (isEdited || isAdded);
  }

  async function handleAddLead() {
    if (!allowSave(newLead)) return;
    let payload = {
      first_name: newLead.first_name.charAt(0).toUpperCase() + newLead.first_name.slice(1).toLowerCase(),
      last_name: newLead.last_name ? newLead.last_name.charAt(0).toUpperCase() + newLead.last_name.slice(1).toLowerCase() : null,
      email: newLead.email?.toLowerCase().trim() || null,
      phone: newLead.phone?.trim() || null,
      company_name: newLead.company_name?.trim() || null,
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
        setFoundLead({
          lead_id: typeof leadId === "object" ? leadId.lead_id : leadId,
        });
        setShowRevenueModal(true);
      }
      await queryClient.invalidateQueries({ queryKey: ["allLeads"] });
      toast(<CustomToast type={"success"} title="Lead Added" message="Lead was added successfully." />);
    } catch (error) {
      if (error.status !== 409 || !["duplicate_email", "duplicate_phone", "duplicate_email_and_phone"].includes(error.detail)) {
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
        await queryClient.invalidateQueries({ queryKey: ["allLeads"] });
        toast(<CustomToast type={"success"} title="Lead Added" message="Lead was added successfully." />);

        // If lead set to closed, show revenue adding modal
        if (lead.lead_status_id != 3 && payload.lead_status_id == 3) {
          setFoundLead({
            lead_id: lead.lead_id,
          });
          setShowRevenueModal(true);
        }
      }
    }
  }

  async function handleViewLead(leadData) {
    try {
      const params = {
        lead_id: leadData.lead_id,
        first_name: leadData.first_name.trim().toLowerCase(),
        email: isDuplicateEmail ? leadData.email.trim().toLowerCase() : null,
        phone: isDuplicatePhone ? leadData.phone.trim() : null,
      };

      const lead = await fetchLead(params);

      if (leadData.lead_id == null) {
        setEditedLead(lead);
      }

      setFoundLead(lead);
      setViewLead(true);
    } catch (error) {
      return;
    }
  }

  async function handleEditLead(leadData) {
    try {
      const params = {
        lead_id: leadData.lead_id,
        first_name: leadData.first_name.trim().toLowerCase(),
        email: null,
        phone: null,
      };

      const lead = await fetchLead(params);

      setFoundLead(lead);
      setEditedLead({ ...lead });
      setIsDuplicateEmail(false);
      setIsDuplicatePhone(false);
      setBlockSave(false);
      setViewLead(true);
    } catch (error) {
      return;
    }
  }

  async function handleSaveEdit() {
    if (!allowSave(editedLead)) return;

    try {
      const email = editedLead.email?.trim() || null;
      const phone = editedLead.phone?.trim() || null;

      const params = {
        lead_id: editedLead.lead_id,
        first_name: editedLead.first_name.trim().toLowerCase(),
      };

      const originalLead = await fetchLead(params);

      let payload = { ...editedLead, email, phone };
      const now = new Date();

      // If original lead is not new and lead is edited to new, overwrite creation date.
      if (originalLead.lead_status_id != 1 && editedLead.lead_status_id == 1) {
        payload = {
          ...payload,
          created_at: now.toISOString(),
        };
      }

      // If original lead is not returning or retry and lead edited to returning or retry, add repeating date.
      if ((editedLead.lead_status_id == 6 || editedLead.lead_status_id == 7) && originalLead.lead_status_id != 6 && originalLead.lead_status_id != 7) {
        payload = {
          ...payload,
          repeated_on: now.toISOString(),
        };
      }

      await updateLead(editedLead.lead_id, payload);

      await queryClient.invalidateQueries({
        queryKey: ["allLeads"],
      });

      if (originalLead.lead_status_id != 3 && editedLead.lead_status_id == 3) {
        // Preserve the lead so the revenue modal can use its lead_id.
        setFoundLead({ ...editedLead });
        setEditedLead(null);
        setViewLead(false);
        setIsDuplicateEmail(false);
        setIsDuplicatePhone(false);
        setBlockSave(false);
        setShowRevenueModal(true);
      } else {
        await handleViewLead({ ...editedLead });

        setEditedLead(null);
        setViewLead(false);
        setIsDuplicateEmail(false);
        setIsDuplicatePhone(false);
        setFoundLead(null);
        setBlockSave(false);
      }

      toast(<CustomToast type={"success"} title="Lead Updated" message="Lead information updated successfully." />);
    } catch (error) {
      if (error.status === 409) {
        if (error.detail === "duplicate_email") {
          setIsDuplicateEmail(true);
          setIsDuplicatePhone(false);

          if (viewLead) {
            setBlockSave(true);
          }
        }

        if (error.detail === "duplicate_phone") {
          setIsDuplicatePhone(true);
          setIsDuplicateEmail(false);

          if (viewLead) {
            setBlockSave(true);
          }
        }

        if (error.detail === "duplicate_email_and_phone") {
          setIsDuplicatePhone(true);
          setIsDuplicateEmail(true);

          if (viewLead) {
            setBlockSave(true);
          }
        }

        return;
      }

      toast(<CustomToast type={"failed"} title="Update Failed" message="Lead information could not be updated. Please try again." />);
    }
  }

  async function handleAddRevenue() {
    const payload = {
      lead_id: foundLead?.lead_id,
      amount: leadRevenue.trim() === "" ? null : leadRevenue.trim(),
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

  useEffect(() => {
    setOrderedLeads(allLeads);
  }, [allLeads]);

  useEffect(() => {
    if (leadsLoading || statusesLoading) return;

    const updateHeight = () => {
      if (!pipelineRef.current) return;

      const top = pipelineRef.current.getBoundingClientRect().top;
      const availableHeight = window.innerHeight - top - 20;

      setPipelineHeight(Math.max(0, availableHeight));
    };

    updateHeight();

    window.addEventListener("resize", updateHeight);

    return () => {
      window.removeEventListener("resize", updateHeight);
    };
  }, [leadsLoading, statusesLoading]);

  useEffect(() => {
    if (isDuplicateEmail || isDuplicatePhone || viewLead || toggleAddLead || showRevenueModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [isDuplicateEmail, isDuplicatePhone, viewLead, toggleAddLead, showRevenueModal]);

  useEffect(() => {
    const handleWindowClick = () => {
      if (viewLead) {
        setEditedLead(null);
        setViewLead(false);
        setIsDuplicateEmail(false);
        setIsDuplicatePhone(false);
        setFoundLead(null);
        setBlockSave(false);
      }

      if (toggleAddLead) {
        setIsDuplicateEmail(false);
        setIsDuplicatePhone(false);
        setToggleAddLead(false);
        setNewLead(null);
      }

      if (showRevenueModal) {
        setShowRevenueModal(false);
        setLeadRevenue("");
        setFoundLead(null);
      }
    };

    window.addEventListener("click", handleWindowClick);

    return () => {
      window.removeEventListener("click", handleWindowClick);
    };
  }, [viewLead, showRevenueModal, toggleAddLead]);

  useEffect(() => {
    setNewLead({ ...newLead, lead_source_id: 1, lead_status_id: 1 });
  }, [toggleAddLead]);

  useEffect(() => {
    const handleResize = () => {
      setIsSmallHeight(window.innerHeight < 736);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  const columns = useMemo(() => {
    return PIPELINE_COLUMNS.map((column) => ({
      ...column,
      status: leadStatuses.find((status) => normalizeStatus(status.status_type) === column.key),
    })).filter((column) => column.status);
  }, [leadStatuses]);

  const handleDragEnd = async ({ active, over }) => {
    if (!over) return;

    const draggedLead = active.data.current?.lead;
    if (!draggedLead) return;

    const overLead = over.data.current?.lead;

    const targetStatusId = over.data.current?.type === "column" ? over.data.current.statusId : overLead?.lead_status_id;

    if (!targetStatusId) return;

    const currentStatusId = draggedLead.lead_status_id;

    if (currentStatusId == targetStatusId) {
      if (!overLead || active.id === over.id) return;

      setOrderedLeads((previous) => {
        const oldIndex = previous.findIndex((lead) => `lead-${lead.lead_id}` === active.id);

        const newIndex = previous.findIndex((lead) => `lead-${lead.lead_id}` === over.id);

        if (oldIndex === -1 || newIndex === -1) {
          return previous;
        }

        return arrayMove(previous, oldIndex, newIndex);
      });

      return;
    }

    const payload = {
      first_name: draggedLead.first_name?.trim(),
      last_name: draggedLead.last_name?.trim() || null,
      company_name: draggedLead.company_name?.trim() || null,
      email: draggedLead.email?.trim() || null,
      phone: draggedLead.phone?.trim() || null,
      lead_source_id: Number(draggedLead.lead_source_id),
      lead_status_id: Number(targetStatusId),
    };

    try {
      await updateLead(draggedLead.lead_id, payload);

      setOrderedLeads((previous) => {
        const oldIndex = previous.findIndex((lead) => lead.lead_id === draggedLead.lead_id);

        if (oldIndex === -1) return previous;

        const updatedLead = {
          ...previous[oldIndex],
          lead_status_id: Number(targetStatusId),
        };

        const next = [...previous];
        next.splice(oldIndex, 1);

        if (overLead) {
          const targetIndex = next.findIndex((lead) => lead.lead_id === overLead.lead_id);

          if (targetIndex !== -1) {
            next.splice(targetIndex, 0, updatedLead);
            return next;
          }
        }

        const lastTargetIndex = next.reduce((lastIndex, lead, index) => (lead.lead_status_id == targetStatusId ? index : lastIndex), -1);

        next.splice(lastTargetIndex + 1, 0, updatedLead);

        return next;
      });

      await queryClient.invalidateQueries({
        queryKey: ["allLeads"],
      });

      // Open revenue modal when dragged into Closed (status ID 3).
      if (currentStatusId != 3 && targetStatusId == 3) {
        setFoundLead({
          ...draggedLead,
          lead_status_id: Number(targetStatusId),
        });
        setShowRevenueModal(true);
      }
    } catch (error) {
      console.error("Could not update lead status:", error);
    }
  };

  const clearDrag = () => {
    setActiveLead(null);
    setActiveCardWidth(null);
  };

  if (leadsLoading || statusesLoading) {
    return (
      <div className="absolute top-1/2 left-1/2 -translate-1/2">
        <span className="material-symbols-outlined animate-spin text-[40px]! text-theme-purple font-bold!">progress_activity</span>
      </div>
    );
  }
  if (leadsError || statusError) {
    return (
      <div className="dashboard-error flex h-full my-auto items-center justify-center">
        <p className="text-secondary text-sm">Failed to load lead data. Please try again.</p>
      </div>
    );
  }

  return (
    <div ref={pipelineRef} style={{ height: pipelineHeight ?? "auto" }} className="w-full min-h-0 flex flex-col gap-3 overflow-hidden">
      <div className="flex items-center justify-end mb-2 max-md:justify-start">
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
      </div>
      {viewLead && foundLead && (
        <div className="fixed h-screen w-screen top-0 left-0 backdrop-blur-xs px-5 z-999">
          <div className={`w-full h-full py-10 flex justify-center ${isSmallHeight ? "items-start" : "items-center"}`}>
            <div onClick={(e) => e.stopPropagation()} className="bg-input-bg relative w-full max-w-150 border border-component-border rounded-xl overflow-hidden overflow-y-auto shadow-theme-shadow">
              <div className="p-4 border-b border-component-border">
                <form className="grid grid-cols-2 gap-x-3 gap-y-4 max-sm:grid-cols-1" onSubmit={(e) => e.preventDefault()}>
                  <div>
                    <div className="relative">
                      <label htmlFor="firstName" className="block text-primary font-bold mb-1 text-[14px]">
                        First Name
                      </label>

                      <input
                        type="text"
                        id="firstName"
                        readOnly={!editedLead}
                        className={`bg-input-bg w-full border border-component-border p-2 text-primary rounded-md pr-8 ${editedLead && !isDuplicateEmail && !isDuplicatePhone && editedLead?.first_name?.trim() != "" ? "focus:border-violet-bg" : ""} ${editedLead?.first_name?.trim() == "" || isDuplicateEmail || isDuplicatePhone ? "outline-theme-red outline-1" : "outline-none"} text-[14px]!`}
                        placeholder={foundLead?.first_name ? foundLead.first_name : "John"}
                        value={editedLead ? editedLead.first_name ?? "" : foundLead?.first_name ?? ""}
                        onChange={(e) => {
                          setEditedLead({
                            ...editedLead,
                            first_name: e.target.value,
                          });
                          setIsDuplicateEmail(false);
                          setIsDuplicatePhone(false);
                        }}
                      />

                      {editedLead && <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary">edit</span>}
                    </div>

                    {editedLead?.first_name?.trim() == "" && (
                      <p className="text-[10px] flex items-center gap-x-1 leading-none text-theme-red my-2">
                        <span className="material-symbols-outlined text-[12px]! mb-0.5">info</span>
                        First name is required
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="relative">
                      <label htmlFor="lastName" className="block text-primary font-bold mb-1 text-[14px]">
                        Last Name
                      </label>

                      <input
                        type="text"
                        id="lastName"
                        readOnly={!editedLead}
                        className={`bg-input-bg w-full border border-component-border p-2 pr-8 ${editedLead ? "focus:border-violet-bg" : ""} text-primary rounded-md outline-none text-[14px]!`}
                        placeholder={foundLead?.last_name || "Doe"}
                        value={editedLead ? editedLead.last_name ?? "" : foundLead?.last_name ?? ""}
                        onChange={(e) =>
                          setEditedLead({
                            ...editedLead,
                            last_name: e.target.value,
                          })
                        }
                      />

                      {editedLead && <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary">edit</span>}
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
                        readOnly={!editedLead}
                        className={`bg-input-bg w-full border border-component-border p-2 pr-8 ${editedLead && !isDuplicateEmail && (editedLead?.phone?.trim() != "" || editedLead?.email?.trim() != "") ? "focus:border-violet-bg" : ""} text-primary rounded-md ${(editedLead?.email?.trim() == "" && editedLead?.phone?.trim() == "") || isDuplicateEmail ? "outline-theme-red outline-1" : "outline-none"} text-[14px]!`}
                        placeholder={foundLead?.email || "johndoes@gmail.com"}
                        value={editedLead ? editedLead.email ?? "" : foundLead?.email ?? ""}
                        onChange={(e) => {
                          setEditedLead({
                            ...editedLead,
                            email: e.target.value,
                          });
                          setIsDuplicateEmail(false);
                        }}
                      />

                      {editedLead && <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary">edit</span>}
                    </div>

                    {editedLead?.email?.trim() == "" && editedLead?.phone?.trim() == "" && (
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
                        readOnly={!editedLead}
                        className={`bg-input-bg w-full border border-component-border p-2 pr-8 ${editedLead && !isDuplicatePhone && (editedLead?.phone?.trim() != "" || editedLead?.email?.trim() != "") ? "focus:border-violet-bg" : ""} text-primary rounded-md ${(editedLead?.phone?.trim() == "" && editedLead?.email?.trim() == "") || isDuplicatePhone ? "outline-theme-red outline-1" : "outline-none"} text-[14px]!`}
                        placeholder={foundLead?.phone || "9999999999"}
                        value={editedLead ? editedLead.phone ?? "" : foundLead?.phone ?? ""}
                        onChange={(e) => {
                          setEditedLead({
                            ...editedLead,
                            phone: e.target.value,
                          });
                          setIsDuplicatePhone(false);
                        }}
                      />

                      {editedLead && <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary">edit</span>}
                    </div>
                  </div>

                  {(isDuplicateEmail || isDuplicatePhone) && (
                    <p className="text-[13px] col-span-2 flex items-center gap-x-1 leading-none text-theme-red max-sm:col-span-1">
                      <span className="material-symbols-outlined text-[12px]! mt-px">info</span>

                      {isDuplicateEmail && !isDuplicatePhone && <span className="text-wrap mt-0.5">Another lead with same name and email already exists.</span>}

                      {!isDuplicateEmail && isDuplicatePhone && <span className="text-wrap mt-0.5">Another lead with same name and phone number already exists.</span>}

                      {isDuplicateEmail && isDuplicatePhone && <span className="text-wrap mt-0.5">Another lead with same name, email and phone number already exists.</span>}
                    </p>
                  )}

                  <div className="col-span-2 relative max-sm:col-span-1">
                    <label htmlFor="companyName" className="block text-primary font-bold mb-1 text-[14px]">
                      Company Name
                    </label>

                    <input
                      type="text"
                      id="CompanyName"
                      readOnly={!editedLead}
                      className={`bg-input-bg w-full border border-component-border p-2 pr-8 ${editedLead ? "focus:border-violet-bg" : ""} text-primary rounded-md outline-none text-[14px]!`}
                      placeholder={foundLead?.company_name || userDetail?.company}
                      value={editedLead ? editedLead.company_name ?? "" : foundLead?.company_name ?? ""}
                      onChange={(e) =>
                        setEditedLead({
                          ...editedLead,
                          company_name: e.target.value,
                        })
                      }
                    />

                    {editedLead && <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary">edit</span>}
                  </div>

                  <div>
                    <label htmlFor="source" className="block text-primary font-bold mb-1 text-[14px]">
                      Source
                    </label>

                    <Combobox
                      id="source"
                      disabled={!editedLead}
                      autoHighlight
                      items={leadSources}
                      value={editedLead?.lead_source_id ?? foundLead?.lead_source_id}
                      onValueChange={(value) =>
                        setEditedLead((prev) => ({
                          ...prev,
                          lead_source_id: value,
                        }))
                      }
                    >
                      <ComboboxChips ref={sourceAnchor}>
                        <ComboboxValue>
                          <React.Fragment>
                            <div className={`py-1.5 px-2 w-fit rounded-md font-medium flex items-center gap-x-1 ${badgeColors[leadSources.find((source) => source.lead_source_id == (editedLead?.lead_source_id ?? foundLead?.lead_source_id))?.source_name]?.bg ?? ""}`}>
                              <span className={`text-[11px] leading-none ${badgeColors[leadSources.find((source) => source.lead_source_id == (editedLead?.lead_source_id ?? foundLead?.lead_source_id))?.source_name]?.text ?? ""}`}>{leadSources.find((source) => source.lead_source_id == (editedLead?.lead_source_id ?? foundLead?.lead_source_id))?.source_name ?? "Select source"}</span>
                            </div>

                            <ComboboxChipsInput hidden />
                          </React.Fragment>
                        </ComboboxValue>

                        {editedLead && <span className="material-symbols-outlined font-medium! text-[22px]! text-secondary">keyboard_arrow_down</span>}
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

                    <Combobox
                      id="status"
                      disabled={!editedLead}
                      value={editedLead?.lead_status_id ?? foundLead?.lead_status_id}
                      autoHighlight
                      items={leadStatuses}
                      onValueChange={(value) =>
                        setEditedLead((prev) => ({
                          ...prev,
                          lead_status_id: value,
                        }))
                      }
                    >
                      <ComboboxChips ref={statusAnchor}>
                        <ComboboxValue>
                          <React.Fragment>
                            <div className={`py-1.5 px-2 w-fit rounded-md font-medium flex items-center gap-x-1 ${badgeColors[leadStatuses.find((status) => status.lead_status_id == (editedLead?.lead_status_id ?? foundLead?.lead_status_id))?.status_type]?.bg ?? ""}`}>
                              <span className={`text-[11px] leading-none ${badgeColors[leadStatuses.find((status) => status.lead_status_id == (editedLead?.lead_status_id ?? foundLead?.lead_status_id))?.status_type]?.text ?? ""}`}>{leadStatuses.find((status) => status.lead_status_id == (editedLead?.lead_status_id ?? foundLead?.lead_status_id))?.status_type ?? "Select status"}</span>
                            </div>

                            <ComboboxChipsInput hidden />
                          </React.Fragment>
                        </ComboboxValue>

                        {editedLead && <span className="material-symbols-outlined font-medium! text-[22px]! text-secondary">keyboard_arrow_down</span>}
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
              </div>

              <div className="p-4">
                <div className="flex gap-x-2 justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      setEditedLead(null);
                      setViewLead(false);
                      setIsDuplicateEmail(false);
                      setIsDuplicatePhone(false);
                      setFoundLead(null);
                      setBlockSave(false);
                    }}
                    className="text-primary! absolute top-2 right-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>

                  {editedLead != null && (
                    <button
                      type="button"
                      onClick={async () => {
                        setEditedLead(null);
                        setIsDuplicateEmail(false);
                        setIsDuplicatePhone(false);
                        await handleViewLead(foundLead);
                      }}
                      className="text-sm! min-w-18 bg-red-bg p-2 text-theme-red font-bold rounded-md cursor-pointer"
                    >
                      Discard
                    </button>
                  )}

                  {editedLead == null ? (
                    <button type="button" onClick={() => setEditedLead({ ...foundLead })} className="text-sm! min-w-18 bg-green-bg p-2 text-theme-green font-bold rounded-md cursor-pointer">
                      Edit
                    </button>
                  ) : (
                    <button type="button" disabled={!allowSave(editedLead)} onClick={handleSaveEdit} className="text-sm! min-w-18 bg-green-bg p-2 text-theme-green font-bold rounded-md cursor-pointer disabled:cursor-not-allowed!">
                      Save
                    </button>
                  )}
                </div>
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
                  <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-[14px]! text-secondary!">edit</span>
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
                  onClick={async () => {
                    await handleAddRevenue();
                    setShowRevenueModal(false);
                    setLeadRevenue("");
                    setFoundLead(null);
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
              <div className="p-4 border-b border-component-border">
                <form className="grid grid-cols-2 gap-x-3 gap-y-4 max-sm:grid-cols-1">
                  <div>
                    <div className="relative">
                      <label htmlFor="firstName" className="block text-primary font-bold mb-1 text-[14px]">
                        First Name
                      </label>
                      <input type="text" id="firstName" className={`bg-input-bg w-full border border-component-border p-2 text-primary rounded-md pr-8 ${!isDuplicateEmail && !isDuplicatePhone && newLead?.first_name?.trim() != "" ? "focus:border-violet-bg" : ""} ${newLead?.first_name?.trim() == "" || isDuplicateEmail || isDuplicatePhone ? "outline-theme-red outline-1" : "outline-none"} text-[14px]!`} placeholder="John" onChange={(e) => (setNewLead({ ...newLead, first_name: e.target.value }), setIsDuplicateEmail(false), setIsDuplicatePhone(false))} />
                      <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary!">edit</span>
                    </div>
                    {newLead?.first_name?.trim() == "" && (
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
                      <input type="text" id="lastName" className={`bg-input-bg w-full border border-component-border p-2 pr-8 focus:border-violet-bg text-primary rounded-md outline-none text-[14px]!`} placeholder="Doe" onChange={(e) => setNewLead({ ...newLead, last_name: e.target.value })} />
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
                        className={`bg-input-bg w-full border border-component-border p-2 pr-8 ${!isDuplicateEmail && newLead?.phone?.trim() != "" && newLead?.email?.trim() != "" ? "focus:border-violet-bg" : ""} text-primary rounded-md ${(newLead?.email?.trim() == "" && newLead?.phone?.trim() == "") || isDuplicateEmail ? "outline-theme-red outline-1" : "outline-none"} text-[14px]!`}
                        placeholder="johndoe@gmail.com"
                        onChange={(e) => {
                          setNewLead({ ...newLead, email: e.target.value }), setIsDuplicateEmail(false);
                        }}
                      />
                      <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary!">edit</span>
                    </div>
                    {newLead?.email?.trim() == "" && newLead?.phone?.trim() == "" && (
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
                        className={`bg-input-bg w-full border border-component-border p-2 pr-8 ${!isDuplicatePhone && newLead?.phone?.trim() != "" && newLead?.email?.trim() != "" ? "focus:border-violet-bg" : ""} text-primary rounded-md ${(newLead?.phone?.trim() == "" && newLead?.email?.trim() == "") || isDuplicatePhone ? "outline-theme-red outline-1" : "outline-none"} text-[14px]!`}
                        placeholder="999999999"
                        onChange={(e) => {
                          setNewLead({ ...newLead, phone: e.target.value }), setIsDuplicatePhone(false);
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
                    <input type="text" id="CompanyName" className={`bg-input-bg w-full border border-component-border p-2 pr-8 focus:border-violet-bg text-primary rounded-md outline-none text-[14px]!`} placeholder={userDetail.company} onChange={(e) => setNewLead({ ...newLead, company_name: e.target.value })} />
                    <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary!">edit</span>
                  </div>

                  <div>
                    <label htmlFor="source" className="block text-primary font-bold mb-1 text-[14px]">
                      Source
                    </label>
                    <Combobox id="source" autoHighlight items={leadSources} value={newLead?.lead_source_id} onValueChange={(value) => setNewLead({ ...newLead, lead_source_id: value })}>
                      <ComboboxChips ref={sourceAnchor}>
                        <ComboboxValue>
                          <React.Fragment>
                            <div className={`py-1.5 px-2 w-fit ${badgeColors[leadSources.find((source) => source.lead_source_id == newLead.lead_source_id)?.source_name].bg} rounded-md font-medium flex items-center gap-x-1`}>
                              <span className={`text-[11px] ${badgeColors[leadSources.find((source) => source.lead_source_id == newLead.lead_source_id)?.source_name].text} leading-none`}>{leadSources.find((source) => source.lead_source_id == newLead.lead_source_id)?.source_name}</span>
                            </div>
                            <ComboboxChipsInput hidden />
                          </React.Fragment>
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
                    <Combobox id="status" autoHighlight items={leadStatuses} value={newLead?.lead_status_id} onValueChange={(value) => setNewLead({ ...newLead, lead_status_id: value })}>
                      <ComboboxChips ref={statusAnchor}>
                        <ComboboxValue>
                          <React.Fragment>
                            <div className={`py-1.5 px-2 w-fit ${badgeColors[leadStatuses.find((status) => status.lead_status_id == newLead.lead_status_id)?.status_type].bg} rounded-md font-medium flex items-center gap-x-1`}>
                              <span className={`text-[11px] ${badgeColors[leadStatuses.find((status) => status.lead_status_id == newLead.lead_status_id)?.status_type].text} leading-none`}>{leadStatuses.find((status) => status.lead_status_id == newLead.lead_status_id)?.status_type}</span>
                            </div>
                            <ComboboxChipsInput hidden />
                          </React.Fragment>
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
              </div>
              <div className="p-4">
                <div className="flex gap-x-2 justify-end">
                  <button
                    onClick={() => {
                      setIsDuplicateEmail(false), setIsDuplicatePhone(false), setToggleAddLead(false), setNewLead(null);
                    }}
                    className="text-primary! absolute top-2 right-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                  <button disabled={allowSave(newLead) ? false : true} onClick={() => handleAddLead()} className="text-sm! min-w-18 bg-green-bg p-2 text-theme-green font-bold rounded-md cursor-pointer disabled:cursor-not-allowed!">
                    Add
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <DndContext
        collisionDetection={closestCorners}
        onDragStart={({ active }) => {
          setActiveLead(active.data.current?.lead ?? null);
          setActiveCardWidth(active.rect.current?.initial?.width ?? null);
        }}
        onDragEnd={async (event) => {
          try {
            await handleDragEnd(event);
          } finally {
            clearDrag();
          }
        }}
        onDragCancel={clearDrag}
      >
        <div className="w-full grid grid-flow-col grid-rows-[minmax(0,1fr)] auto-cols-[minmax(220px,1fr)] gap-3 flex-1 min-h-0 min-w-0 overflow-x-auto overflow-y-hidden pb-1">
          {columns.map((column) => {
            const columnLeads = orderedLeads.filter((lead) => lead.lead_status_id == column.status.lead_status_id);

            return <PipelineColumn key={column.key} column={column} status={column.status} leads={columnLeads} leadSources={leadSources} onEdit={handleEditLead} />;
          })}
        </div>

        <DragOverlay dropAnimation={null}>
          {activeLead ? (
            <div
              className="max-w-none shrink-0 rotate-1 shadow-theme-shadow pointer-events-none"
              style={{
                width: activeCardWidth ? `${activeCardWidth}px` : "auto",
              }}
            >
              <LeadCardContent lead={activeLead} sourceName={leadSources.find((source) => source.lead_source_id == activeLead.lead_source_id)?.source_name} />
            </div>
          ) : null}
        </DragOverlay>
      </DndContext>
    </div>
  );
}
