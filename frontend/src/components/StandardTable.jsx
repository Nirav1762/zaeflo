import { Button } from "@/components/shadcn/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/shadcn/dropdown-menu";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/shadcn/table";
import { Link } from "react-router-dom";

export function StandardTable() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead colSpan={6} className="py-3.5 px-5 hover:bg-component-bg">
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
          <TableHead className="py-2.5 px-5 font-semibold text-secondary text-[11px]">STATUS</TableHead>
          <TableHead className="py-2.5 px-5 font-semibold text-secondary text-[11px]">TIME</TableHead>
          <TableHead className="text-right py-2.5"></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell className="text-secondary text-[11px] px-5 py-4">L-2941</TableCell>
          <TableCell className="px-5 py-4">
            <div>
              <p className="text-[13px] font-medium text-primary">Priya Mehta</p>
              <p className="text-[11px] text-secondary">priya.mehta@novatech.in</p>
            </div>
          </TableCell>
          <TableCell className="text-[13px] px-5 py-4 text-secondary">NovaTech Solutions</TableCell>
          <TableCell className="font-medium px-5 py-4">
            <div className="py-1.5 px-2 bg-green-bg w-fit text-white rounded-md font-medium flex items-center gap-x-1">
              <span className="text-[11px] text-theme-green leading-none">New</span>
            </div>
          </TableCell>
          <TableCell className="text-[12px] px-5 text-secondary">2 min ago</TableCell>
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
      </TableBody>
      <TableFooter>
        <TableRow>
          <TableCell colSpan={6} className="py-2.5 px-5">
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
