import { useEffect, useState } from "react";
import { Button } from "@/components/shadcn/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/shadcn/dropdown-menu";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/shadcn/table";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/shadcn/select";
import { Link } from "react-router-dom";

import { badgeColors } from "@/data/badgeColor";

export function StandardTable({ leads, leadSources, leadStatuses, totalLeads }) {
  const [editableRow, setEditableRow] = useState();
  const [editedLead, setEditedLead] = useState();

  function isLeadValid(lead) {
    const hasFirstName = lead.first_name?.trim() !== "";
    const hasContact = lead.email?.trim() !== "" || lead.phone?.trim() !== "";

    return hasFirstName && hasContact;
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
                          {lead.first_name && <input type="text" className={`bg-input-bg border border-component-border p-2 text-primary rounded-md ${editedLead.first_name.trim() == "" ? "outline-theme-red outline-1" : "outline-none"} text-[13px]!`} size={lead.first_name.length + 5} placeholder={lead.first_name} value={editedLead.first_name} onChange={(e) => setEditedLead({ ...editedLead, first_name: e.target.value })} />}
                          {lead.last_name && <input type="text" className="bg-input-bg border border-component-border p-2 text-primary outline-none rounded-md text-[13px]!" size={lead.last_name.length + 5} placeholder={lead.last_name} value={editedLead.last_name} onChange={(e) => setEditedLead({ ...editedLead, last_name: e.target.value })} />}
                        </div>
                        {lead.first_name && editedLead.first_name.trim() == "" && (
                          <p className="text-[10px] flex items-center gap-x-1 leading-none text-theme-red mb-2">
                            <span className="material-symbols-outlined text-[12px]!">info</span>First name is required
                          </p>
                        )}
                        {lead.email && <input type="email" className={`bg-input-bg border border-component-border p-2 text-primary block mb-1.5 ${editedLead.email.trim() == "" && editedLead.phone.trim() == "" ? "outline-theme-red outline-1" : "outline-none"} rounded-md text-[13px]!`} size={lead.email.length + 5} placeholder={lead.email} value={editedLead.email} onChange={(e) => setEditedLead({ ...editedLead, email: e.target.value })} />}
                        {lead.phone && <input type="number" className={`bg-input-bg border border-component-border p-2 text-primary block ${editedLead.email.trim() == "" && editedLead.phone.trim() == "" ? "outline-theme-red outline-1" : "outline-none"} rounded-md text-[12px]!`} size={lead.phone.length + 5} placeholder={lead.phone} value={editedLead.phone} onChange={(e) => setEditedLead({ ...editedLead, phone: e.target.value })} />}
                        {lead.email && lead.phone && editedLead.email.trim() == "" && editedLead.phone.trim() == "" && (
                          <p className="text-[10px] flex items-center gap-x-1 leading-none text-theme-red mt-2">
                            <span className="material-symbols-outlined text-[12px]!">info</span>Email or phone number is required
                          </p>
                        )}
                      </div>
                    ) : (
                      <div>
                        <p className="text-[13px] font-medium text-primary">
                          {lead.first_name && lead.first_name} {lead.last_name && lead.last_name}
                        </p>
                        <p className="text-[11px] text-secondary">{lead.email && lead.email}</p>
                        <p className="text-[11px] text-secondary">{lead.phone && lead.phone}</p>
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="text-[13px] px-5 py-4 text-secondary">{editableRow == lead.lead_id ? lead.company_name && <input type="text" className="bg-input-bg border border-component-border p-2 text-primary rounded-md outline-none text-[13px]!" size={lead.company_name.length + 5} value={editedLead.company_name} placeholder={lead.company_name} onChange={(e) => setEditedLead({ ...editedLead, company_name: e.target.value })} /> : lead.company_name && lead.company_name}</TableCell>
                  <TableCell className="font-medium px-5 py-4">
                    {lead.lead_id == editableRow ? (
                      <Select className="font-normal! text-[13px]!" value={editedLead.source_name ?? leadSources.find((source) => source.lead_source_id == editedLead.lead_source_id)?.source_name} onValueChange={(value) => setEditedLead({ ...editedLead, source_name: value })}>
                        <SelectTrigger className="w-full max-w-48 bg-input-bg! border-component-border!">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="shadow-theme-shadow!">
                          <SelectGroup>
                            <SelectLabel>Sources</SelectLabel>
                            {leadSources.map((source) => (
                              <SelectItem key={source.lead_source_id} value={source.source_name} className="rounded-none cursor-pointer">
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
                      <Select className="font-regular! text-[13px]!" value={editedLead.status_type ?? leadStatuses.find((status) => status.lead_status_id == editedLead.lead_status_id)?.status_type} onValueChange={(value) => setEditedLead({ ...editedLead, status_type: value })}>
                        <SelectTrigger className="w-full max-w-48 bg-input-bg! border-component-border!">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="shadow-theme-shadow!">
                          <SelectGroup>
                            <SelectLabel>Status</SelectLabel>
                            {leadStatuses.map((status) => (
                              <SelectItem key={status.lead_status_id} value={status.status_type} className="rounded-none cursor-pointer">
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
                          <button className="block w-full">
                            <DropdownMenuItem className="hover:cursor-pointer" variant="destructive">
                              Delete
                            </DropdownMenuItem>
                          </button>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    ) : (
                      <div className="flex items-center gap-x-2 w-full justify-end">
                        <button disabled={!isLeadValid(editedLead)} className="py-1 px-2 font-medium text-theme-green text-[13px]! bg-green-bg rounded-md disabled:cursor-not-allowed!">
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
              <p className="text-[11px] text-secondary leading-normal">{`Showing ${leads.length > 0 ? "10" : "0"} of ${leads.length > 0 ? totalLeads : "0"} leads`}</p>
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
