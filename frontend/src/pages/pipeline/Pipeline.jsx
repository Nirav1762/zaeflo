import React, { useMemo, useState, useEffect, useRef } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { DndContext, closestCorners, useDroppable, DragOverlay } from "@dnd-kit/core";
import { SortableContext, useSortable, verticalListSortingStrategy, arrayMove } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { fetchAllLeads, fetchLeadStatuses, fetchLeadSources, updateLead } from "@/api/leadData";
import { badgeColors } from "@/data/badgeColor";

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
  if (amount == null || amount === 0) return "";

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

const getLeadName = (lead) => [lead.first_name, lead.last_name].filter(Boolean).join(" ");

function LeadCardContent({ lead, sourceName }) {
  const sourceColors = badgeColors[sourceName] ?? {};

  return (
    <div className="w-full min-w-0 bg-component-bg border border-component-border rounded-xl p-3 hover:border-violet-bg transition-colors">
      <div className="min-w-0">
        <p className="text-primary text-[12px] font-semibold truncate">{getLeadName(lead) || "Unnamed Lead"}</p>

        <p className="text-secondary text-[10px] mt-0.5 truncate">{lead.company_name || "—"}</p>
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

          <span className="text-primary text-[10px] font-semibold whitespace-nowrap">{formatRevenue(lead.ltv, `en-${lead.locale}`, lead.currency)}</span>
        </div>
      </div>
    </div>
  );
}

function LeadCard({ lead, sourceName }) {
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
    <div ref={setNodeRef} style={style} {...attributes} {...listeners} className="w-full min-w-0 cursor-grab active:cursor-grabbing touch-none">
      <LeadCardContent lead={lead} sourceName={sourceName} />
    </div>
  );
}

function PipelineColumn({ column, status, leads, leadSources }) {
  const { setNodeRef, isOver } = useDroppable({
    id: `column-${column.key}`,
    data: {
      type: "column",
      statusId: status.lead_status_id,
    },
  });

  const totalValue = leads.reduce((total, lead) => total + (Number(lead.ltv) || 0), 0);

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

            return <LeadCard key={lead.lead_id} lead={lead} sourceName={source?.source_name} />;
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

  const pipelineRef = useRef(null);

  const [pipelineHeight, setPipelineHeight] = useState(null);
  const [activeLead, setActiveLead] = useState(null);
  const [activeCardWidth, setActiveCardWidth] = useState(null);
  const [orderedLeads, setOrderedLeads] = useState([]);

  const { data: allLeads = [], isLoading: leadsLoading } = useQuery({
    queryKey: ["allLeads"],
    queryFn: fetchAllLeads,
  });

  const { data: leadStatuses = [], isLoading: statusesLoading } = useQuery({
    queryKey: ["leadStatuses"],
    queryFn: fetchLeadStatuses,
  });

  const { data: leadSources = [] } = useQuery({
    queryKey: ["leadSources"],
    queryFn: fetchLeadSources,
  });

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
      <div className="w-full flex items-center justify-center">
        <p className="text-secondary text-sm">Loading pipeline...</p>
      </div>
    );
  }

  return (
    <div ref={pipelineRef} style={{ height: pipelineHeight ?? "auto" }} className="w-full min-h-0 flex flex-col gap-3 overflow-hidden">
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

            return <PipelineColumn key={column.key} column={column} status={column.status} leads={columnLeads} leadSources={leadSources} />;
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
