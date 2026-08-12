import { Button } from "@/components/shadcn/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/shadcn/dropdown-menu";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/shadcn/table";
import { Link } from "react-router-dom";

import { badgeColors } from "@/data/badgeColor";

export function StandardTable({ leads, leadSources, leadStatuses, totalLeads }) {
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
                <TableRow key={lead.lead_id}>
                  <TableCell className="text-secondary text-[11px] px-5 py-4">L-{lead.lead_number}</TableCell>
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
                    <div className={`py-1.5 px-2 ${badgeColors[leadSources.find((source) => source.lead_source_id === lead.lead_source_id)?.source_name].bg} w-fit rounded-md font-medium flex items-center gap-x-1`}>
                      <span className={`text-[11px] ${badgeColors[leadSources.find((source) => source.lead_source_id === lead.lead_source_id)?.source_name].text} leading-none`}>{leadSources.find((source) => source.lead_source_id === lead.lead_source_id)?.source_name}</span>
                    </div>
                  </TableCell>
                  <TableCell className="font-medium px-5 py-4">
                    <div className={`py-1.5 px-2 ${badgeColors[leadStatuses.find((status) => status.lead_status_id === lead.lead_status_id)?.status_type].bg} w-fit rounded-md font-medium flex items-center gap-x-1`}>
                      <span className={`text-[11px] ${badgeColors[leadStatuses.find((status) => status.lead_status_id === lead.lead_status_id)?.status_type].text} leading-none`}>{leadStatuses.find((status) => status.lead_status_id === lead.lead_status_id)?.status_type}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-[12px] px-5 text-secondary">{timeAgo(lead.created_at)}</TableCell>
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
