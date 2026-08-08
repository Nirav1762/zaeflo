import { useEffect, useState } from "react";
import { Button } from "@/components/shadcn/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/shadcn/dropdown-menu";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/shadcn/table";
import { Link } from "react-router-dom";

import { leadSourceColor } from "@/data/leadSourceColor";
import { leadStatusColor } from "@/data/leadStatusColor";

export function StandardTable() {
  const [leads, setLeads] = useState([]);

  async function fetchLeads() {
    try {
      const response = await fetch("http://127.0.0.1:8000/api/leads/");
      const leadData = await response.json();
      setLeads(leadData);
      console.log(leadData);
      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${response.status}`);
      }
    } catch {
      console.log("Error occured");
    }
  }

  useEffect(() => {
    fetchLeads();
  }, []);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead colSpan={7} className="py-3.5 px-5 hover:bg-component-bg">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-primary">Recent Leads</h3>
                <p className="text-xs text-secondary">Last 10 new entries in your pipeline</p>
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
        {leads.map(
          (lead, index) =>
            index < 11 && (
              <TableRow key={lead.lead_id}>
                <TableCell className="text-secondary text-[11px] px-5 py-4">L-{lead.lead_id}</TableCell>
                <TableCell className="px-5 py-4">
                  <div>
                    <p className="text-[13px] font-medium text-primary">
                      {lead.first_name} {lead.last_name}
                    </p>
                    <p className="text-[11px] text-secondary">{lead.email}</p>
                  </div>
                </TableCell>
                <TableCell className="text-[13px] px-5 py-4 text-secondary">{lead.company_name}</TableCell>
                <TableCell className="font-medium px-5 py-4">
                  <div className={`py-1.5 px-2 bg-${leadSourceColor[lead.lead_source_id]}-bg w-fit text-white rounded-md font-medium flex items-center gap-x-1`}>
                    <span className={`text-[11px] text-theme-${leadSourceColor[lead.lead_source_id]} leading-none`}>{leadSourceColor[lead.lead_source_id]}</span>
                  </div>
                </TableCell>
                <TableCell className="font-medium px-5 py-4">
                  <div className={`py-1.5 px-2 bg-${leadStatusColor[lead.lead_status_id]}-bg w-fit text-white rounded-md font-medium flex items-center gap-x-1`}>
                    <span className={`text-[11px] text-theme-${leadStatusColor[lead.lead_status_id]} leading-none`}>{leadStatusColor[lead.lead_status_id]}</span>
                  </div>
                </TableCell>
                <TableCell className="text-[12px] px-5 text-secondary">{lead.created_at}</TableCell>
                <TableCell className="text-right px-5 py-4">
                  <DropdownMenu>
                    <DropdownMenuTrigger
                      render={
                        <Button variant="action" size="icon" className="size-8">
                          <span className="material-symbols-outlined text-[16px]! text-button-dot-color">more_horiz</span>
                          <span className="sr-only">Open menu</span>
                        </Button>
                      }
                    />
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem>Edit</DropdownMenuItem>
                      <DropdownMenuItem>Duplicate</DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </TableCell>
              </TableRow>
            )
        )}
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={7} className="py-2.5 px-5">
            <div className="flex items-center justify-between gap-x-5">
              <p className="text-[11px] text-secondary leading-normal">Showing 10 of 514 leads</p>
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
