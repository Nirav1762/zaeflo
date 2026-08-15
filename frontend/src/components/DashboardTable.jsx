import { useState } from "react";
import { Button } from "@/components/shadcn/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/shadcn/dropdown-menu";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/shadcn/table";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/shadcn/select";
import { Link } from "react-router-dom";

import { badgeColors } from "@/data/badgeColor";
import { deleteLead, findLead, updateLead } from "@/api/leadData";

import { useQueryClient } from "@tanstack/react-query";

export function DashboardTable({ leads, leadSources, leadStatuses, totalLeads }) {
  const [editableRow, setEditableRow] = useState();
  const [editedLead, setEditedLead] = useState();
  const queryClient = useQueryClient();

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }
  function isValidPhone(phone) {
    return /^\+?[1-9]\d{7,14}$/.test(phone.trim());
  }
  function isLeadValid(lead) {
    const hasFirstName = lead.first_name?.trim() !== "";

    const email = lead.email?.trim() ?? "";
    const phone = lead.phone?.trim() ?? "";

    const originalLead = leads.find((originalLead) => originalLead.lead_id === lead.lead_id);
    const nameEdited = (lead.first_name ?? "").toLowerCase() !== (originalLead.first_name ?? "").toLowerCase() || (lead.last_name ?? "").toLowerCase() !== (originalLead.last_name ?? "").toLowerCase();
    const emailEdited = (lead.email ?? "").toLowerCase() !== (originalLead.email ?? "").toLowerCase();
    const phoneEdited = (lead.phone ?? "") !== (originalLead.phone ?? "");
    const companyEdited = lead.company_name != leads.find((originalLead) => originalLead.lead_id == lead.lead_id).company_name;
    const sourceEdited = lead.lead_source_id != leads.find((originalLead) => originalLead.lead_id == lead.lead_id).lead_source_id;
    const statusEdited = lead.lead_status_id != leads.find((originalLead) => originalLead.lead_id == lead.lead_id).lead_status_id;

    const hasContact = email !== "" || phone !== "";
    const validEmail = email === "" || isValidEmail(email);
    const validPhone = phone === "" || isValidPhone(phone);

    return hasFirstName && hasContact && validEmail && validPhone && (nameEdited || emailEdited || phoneEdited || companyEdited || sourceEdited || statusEdited);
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
  async function handleSaveEdit() {
    if (!isLeadValid(editedLead)) return;
    try {
      const email = editedLead.email?.trim() || null;
      const phone = editedLead.phone?.trim() || null;

      const payload = { ...editedLead, email, phone };
      const leadId = await findLead(editedLead.first_name, email, phone);
      if (!leadId || leadId == editedLead.lead_id) {
        await updateLead(editedLead.lead_id, payload);
        await queryClient.invalidateQueries({
          queryKey: ["recentLeads"],
        });
        await queryClient.invalidateQueries({
          queryKey: ["dashboardData"],
        });
        setEditableRow();
      } else {
        if (leadId && leadId !== editedLead.lead_id) {
          if (editedLead.phone && !editedLead.email) {
            console.log("A lead with same name and phone number already exists. Please edit the current lead or add an email instead.");
          } else if (!editedLead.phone && editedLead.email) {
            console.log("A lead with the same name and email already exists. Please edit the current lead or add a phone number instead.");
          } else {
            console.log("A lead with same name, email and phone number already exists. Please edit the current lead or delete the existing lead and add a new one insetad.");
          }
        }
      }
    } catch (error) {
      console.error(error);
    }
  }

  async function handleDeleteLead(leadId) {
    try {
      await deleteLead(leadId);
      await queryClient.invalidateQueries({
        queryKey: ["recentLeads"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["dashboardData"],
      });
    } catch (error) {
      console.error(error);
    }
  }
  return (
    <Table className="min-w-205">
      <TableHeader>
        <TableRow>
          <TableHead colSpan={7} className="py-3.5 px-5 hover:bg-component-bg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-primary">Recent Leads</h3>
                <p className="text-xs text-secondary">Newest entries in your pipeline</p>
              </div>

              <button className="py-1.75 px-3 bg-theme-green text-white rounded-lg font-medium flex items-center gap-x-1">
                <span className="material-symbols-outlined text-[13px]! mb-0.5">person_add</span>
                <span className="text-[11px] leading-none">Add Lead</span>
              </button>
            </div>
          </TableHead>
        </TableRow>

        <TableRow>
          <TableHead className="py-2.5 px-5 font-semibold text-secondary text-[11px]">LEAD ID</TableHead>
          <TableHead className="py-2.5 px-5 font-semibold text-secondary text-[11px]">NAME</TableHead>
          <TableHead className="py-2.5 px-5 font-semibold text-secondary text-[11px]">COMPANY</TableHead>
          <TableHead className="py-2.5 px-5 font-semibold text-secondary text-[11px]">SOURCE</TableHead>
          <TableHead className="py-2.5 px-5 font-semibold text-secondary text-[11px]">STATUS</TableHead>
          <TableHead className="py-2.5 px-5 font-semibold text-secondary text-[11px]">TIME</TableHead>
          <TableHead className="text-right py-2.5"></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {leads.length > 0 ? (
          leads.map(
            (lead, index) =>
              index < 10 && (
                <TableRow key={lead.lead_id} className={`${editableRow == lead.lead_id ? "bg-hover-bg/50" : ""}`}>
                  <TableCell className="text-secondary text-[11px] px-5 py-4">L-{lead.lead_number}</TableCell>
                  <TableCell className="px-5 py-4">
                    {editableRow == lead.lead_id ? (
                      <div>
                        <div className="flex gap-x-1.5 mb-1.5">
                          <label htmlFor="firstName" className="hidden"></label>
                          {<input type="text" id="firstName" className={`bg-input-bg border border-component-border p-2 text-primary rounded-md ${editedLead.first_name?.trim() == "" ? "outline-theme-red outline-1" : "outline-none"} text-[13px]!`} size={lead.first_name.length + 5} placeholder={lead.first_name} value={editedLead.first_name ? editedLead.first_name : ""} onChange={(e) => setEditedLead({ ...editedLead, first_name: e.target.value })} />}
                          <label htmlFor="lastName" className="hidden"></label>
                          {<input type="text" id="lastName" className="bg-input-bg border border-component-border p-2 text-primary outline-none rounded-md text-[13px]!" size={lead.last_name ? lead.last_name.length + 5 : 10} placeholder={lead.last_name ? lead.last_name : "Doe"} value={editedLead.last_name ? editedLead.last_name : ""} onChange={(e) => setEditedLead({ ...editedLead, last_name: e.target.value })} />}
                        </div>
                        {editedLead.first_name.trim() == "" && (
                          <p className="text-[10px] flex items-center gap-x-1 leading-none text-theme-red my-2">
                            <span className="material-symbols-outlined text-[12px]! mb-0.5">info</span>First name is required
                          </p>
                        )}
                        {<input type="email" className={`bg-input-bg border border-component-border p-2 text-primary block mb-1.5 ${editedLead.email?.trim() == "" && editedLead.phone?.trim() == "" ? "outline-theme-red outline-1" : "outline-none"} rounded-md text-[13px]!`} size={lead.email ? lead.email.length + 5 : 30} placeholder={lead.email ? lead.email : "johndoe@gmail.com"} value={editedLead.email ? editedLead.email : ""} onChange={(e) => setEditedLead({ ...editedLead, email: e.target.value })} />}
                        {<input type="tel" className={`bg-input-bg border border-component-border p-2 text-primary block ${editedLead.email?.trim() == "" && editedLead.phone?.trim() == "" ? "outline-theme-red outline-1" : "outline-none"} rounded-md text-[12px]!`} size={lead.phone ? lead.phone.length + 5 : 20} placeholder={lead.phone ? lead.phone : "8279261028"} value={editedLead.phone ? editedLead.phone : ""} onChange={(e) => setEditedLead({ ...editedLead, phone: e.target.value })} />}
                        {!editedLead.email?.trim() && !editedLead.phone?.trim() && (
                          <p className="text-[10px] flex items-center gap-x-1 leading-none text-theme-red mt-2">
                            <span className="material-symbols-outlined text-[12px]! mb-0.5">info</span>
                            Email or phone number is required
                          </p>
                        )}
                      </div>
                    ) : (
                      <div>
                        <p className="text-[13px] font-medium text-primary">
                          {lead.first_name && lead.first_name} {lead.last_name && lead.last_name}
                        </p>
                        <p className="text-[11px] text-secondary">{lead.email && lead.email.toLowerCase()}</p>
                        <p className="text-[10px] text-secondary">{lead.phone && lead.phone}</p>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-[13px] px-5 py-4 text-secondary">{editableRow == lead.lead_id ? <input type="text" className="bg-input-bg border border-component-border p-2 text-primary rounded-md outline-none text-[13px]!" size={lead.company_name ? lead.company_name.length + 5 : 30} value={editedLead.company_name} placeholder={lead.company_name ? lead.company_name : "Galent Media"} onChange={(e) => setEditedLead({ ...editedLead, company_name: e.target.value })} /> : lead.company_name && lead.company_name}</TableCell>
                  <TableCell className="font-medium px-5 py-4">
                    {lead.lead_id == editableRow ? (
                      <Select className="font-normal! text-[13px]!" value={leadSources.find((source) => source.lead_source_id == editedLead.lead_source_id).source_name} onValueChange={(value) => setEditedLead({ ...editedLead, lead_source_id: value })}>
                        <SelectTrigger className="w-full max-w-48 bg-input-bg! border-component-border!">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="shadow-theme-shadow!">
                          <SelectGroup>
                            <SelectLabel>Sources</SelectLabel>
                            {leadSources.map((source) => (
                              <SelectItem key={source.lead_source_id} value={source.lead_source_id} className="rounded-none cursor-pointer">
                                {source.source_name}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    ) : (
                      <div className={`py-1.5 px-2 ${badgeColors[leadSources.find((source) => source.lead_source_id === lead.lead_source_id)?.source_name].bg} w-fit rounded-md font-medium flex items-center gap-x-1`}>
                        <span className={`text-[11px] ${badgeColors[leadSources.find((source) => source.lead_source_id === lead.lead_source_id)?.source_name].text} leading-none`}>{leadSources.find((source) => source.lead_source_id === lead.lead_source_id)?.source_name}</span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium px-5 py-4">
                    {lead.lead_id == editableRow ? (
                      <Select className="font-regular! text-[13px]!" value={leadStatuses.find((status) => status.lead_status_id == editedLead.lead_status_id).status_type} onValueChange={(value) => setEditedLead({ ...editedLead, lead_status_id: value })}>
                        <SelectTrigger className="w-full max-w-48 bg-input-bg! border-component-border!">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="shadow-theme-shadow!">
                          <SelectGroup>
                            <SelectLabel>Status</SelectLabel>
                            {leadStatuses.map((status) => (
                              <SelectItem key={status.lead_status_id} value={status.lead_status_id} className="rounded-none cursor-pointer">
                                {status.status_type}
                              </SelectItem>
                            ))}
                          </SelectGroup>
                        </SelectContent>
                      </Select>
                    ) : (
                      <div className={`py-1.5 px-2 ${badgeColors[leadStatuses.find((status) => status.lead_status_id === lead.lead_status_id)?.status_type].bg} w-fit rounded-md font-medium flex items-center gap-x-1`}>
                        <span className={`text-[11px] ${badgeColors[leadStatuses.find((status) => status.lead_status_id === lead.lead_status_id)?.status_type].text} leading-none`}>{leadStatuses.find((status) => status.lead_status_id === lead.lead_status_id)?.status_type}</span>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-[12px] px-5 text-secondary">{timeAgo(lead.created_at)}</TableCell>
                  <TableCell className="text-right px-5 py-4">
                    {editableRow != lead.lead_id ? (
                      <DropdownMenu>
                        <DropdownMenuTrigger
                          render={
                            <Button variant="action" size="icon" className="size-8">
                              <span className="material-symbols-outlined text-[16px]! text-button-dot-color">more_horiz</span>
                              <span className="sr-only">Open menu</span>
                            </Button>
                          }
                        />
                        <DropdownMenuContent align="end" className="hover:cursor-pointer">
                          <button className="block w-full" onClick={() => (setEditableRow(lead.lead_id), setEditedLead({ ...lead }))}>
                            <DropdownMenuItem className="hover:cursor-pointer">Edit</DropdownMenuItem>
                          </button>
                          <button className="block w-full">
                            <DropdownMenuItem className="hover:cursor-pointer">View</DropdownMenuItem>
                          </button>
                          <DropdownMenuSeparator />
                          <button onClick={() => handleDeleteLead(lead.lead_id)} className="block w-full">
                            <DropdownMenuItem className="hover:cursor-pointer" variant="destructive">
                              Delete
                            </DropdownMenuItem>
                          </button>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ) : (
                      <div className="flex items-center gap-x-2 w-full justify-end">
                        <button disabled={!isLeadValid(editedLead)} onClick={() => handleSaveEdit()} className="py-1 px-2 font-medium text-theme-green text-[13px]! bg-green-bg rounded-md disabled:cursor-not-allowed!">
                          Save
                        </button>
                        <button onClick={() => setEditableRow()} className="py-1 px-2 font-medium text-theme-red text-[13px]! bg-red-bg rounded-md">
                          Discard
                        </button>
                      </div>
                    )}
                  </TableCell>
                </TableRow>
              )
          )
        ) : (
          <TableRow>
            <TableCell colSpan={7} className="px-5 py-4 text-center font-medium text-primary">
              No New Leads
            </TableCell>
          </TableRow>
        )}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={7} className="py-2.5 px-5">
            <div className="flex items-center justify-between gap-x-5">
              <p className="text-[11px] text-secondary leading-normal">{`Showing ${leads.length > 0 ? (leads.length < 10 ? leads.length : "10") : "0"} of ${leads.length > 0 ? totalLeads : "0"} leads`}</p>
              <Link to={"/leads"} className="flex items-center gap-x-1">
                <span className="text-theme-green font-medium text-[12px]">View All Leads</span>
                <span className="material-symbols-outlined text-theme-green text-[12px]!">arrow_outward</span>
              </Link>
            </div>
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  );
}
