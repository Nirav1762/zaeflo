import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import * as React from "react";
import { Button } from "@/components/shadcn/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/shadcn/dropdown-menu";
import { Table, TableBody, TableCell, TableFooter, TableHead, TableHeader, TableRow } from "@/components/shadcn/table";
import { Combobox, ComboboxChips, ComboboxChipsInput, ComboboxContent, ComboboxItem, ComboboxList, ComboboxValue, useComboboxAnchor } from "@/components/shadcn/combobox";
import { Link } from "react-router-dom";

import { badgeColors } from "@/data/badgeColor";
import { addLead, addRevenue, deleteLead, fetchLead, updateLead } from "@/api/leadData";

import { fetchUser } from "@/api/userDetails";
import { useQueryClient, useQuery } from "@tanstack/react-query";
import CustomToast from "./CustomToast";

export function DashboardTable({ leads, leadSources, leadStatuses, totalLeads, dashboardData }) {
  const { data: userDetail } = useQuery({ queryKey: ["userDetails"], queryFn: fetchUser });

  const [editableRow, setEditableRow] = useState();
  const [editedLead, setEditedLead] = useState(null);
  const [deleteSelectedLead, setdeleteSelectedLead] = useState([null, false]);
  const [viewLead, setViewLead] = useState(false);
  const [foundLead, setFoundLead] = useState(null);
  const [toggleAddLead, setToggleAddLead] = useState(false);
  const [newLead, setNewLead] = useState(null);
  const [showRevenueModal, setShowRevenueModal] = useState(false);
  const [leadRevenue, setLeadRevenue] = useState("");
  const [isSmallHeight, setIsSmallHeight] = useState(() => window.innerHeight < 736);

  const [isDuplicatePhone, setIsDuplicatePhone] = useState(false);
  const [isDuplicateEmail, setIsDuplicateEmail] = useState(false);
  const [blockSave, setBlockSave] = useState(false);

  const queryClient = useQueryClient();
  const sourceAnchor = useComboboxAnchor();
  const statusAnchor = useComboboxAnchor();

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
  }

  function isValidPhone(phone) {
    return /^\+?[1-9]\d{7,14}$/.test(phone.trim());
  }

  function allowSave(lead) {
    const hasFirstName = lead?.first_name?.trim() !== "";
    const email = lead?.email?.trim() ?? "";
    const phone = lead?.phone?.trim() ?? "";

    const hasContact = email !== "" || phone !== "";
    const validEmail = email === "" || isValidEmail(email);
    const validPhone = phone === "" || isValidPhone(phone);

    let isAdded,
      isEdited = false;

    if (lead?.lead_id) {
      const originalLead = leads.find((originalLead) => originalLead.lead_id === lead.lead_id);
      const nameEdited = (lead.first_name ?? "").toLowerCase() !== (originalLead.first_name ?? "").toLowerCase() || (lead.last_name ?? "").toLowerCase() !== (originalLead.last_name ?? "").toLowerCase();
      const emailEdited = (lead.email ?? "").toLowerCase() !== (originalLead.email ?? "").toLowerCase();
      const phoneEdited = (lead.phone ?? "") !== (originalLead.phone ?? "");
      const companyEdited = lead.company_name != leads.find((originalLead) => originalLead.lead_id == lead.lead_id).company_name;
      const sourceEdited = lead.lead_source_id != leads.find((originalLead) => originalLead.lead_id == lead.lead_id).lead_source_id;
      const statusEdited = lead.lead_status_id != leads.find((originalLead) => originalLead.lead_id == lead.lead_id).lead_status_id;
      isEdited = nameEdited || emailEdited || phoneEdited || companyEdited || sourceEdited || statusEdited;
    } else {
      isAdded = true;
    }

    return hasFirstName && hasContact && validEmail && validPhone && !isDuplicateEmail && !isDuplicatePhone && (isEdited || isAdded);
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

      // If original lead is not new and lead is edited to new, overwrite creation date
      if (originalLead.lead_status_id != 1 && editedLead.lead_status_id == 1) {
        payload = { ...payload, created_at: now.toISOString() };
      }
      // If original lead is not returning or retry and lead edited to returning or retry, add repeating date
      if ((editedLead.lead_status_id == 6 || editedLead.lead_status_id == 7) && originalLead.lead_status_id != 6 && originalLead.lead_status_id != 7) {
        payload = { ...payload, repeated_on: now.toISOString() };
      }
      await updateLead(editedLead.lead_id, payload);

      if (originalLead.lead_status_id != 3 && editedLead.lead_status_id == 3) {
        if (viewLead) {
          setViewLead(false);
        }
        setFoundLead(editedLead.lead_id);
        setShowRevenueModal(true);
      }

      await queryClient.invalidateQueries({
        queryKey: ["recentLeads"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["dashboardData"],
      });

      setEditableRow();
      setEditedLead(null);
      setIsDuplicatePhone(false);
      setIsDuplicateEmail(false);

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
        setFoundLead(leadId);
        setShowRevenueModal(true);
      }
      await queryClient.invalidateQueries({ queryKey: ["recentLeads"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboardData"] });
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

      await queryClient.invalidateQueries({ queryKey: ["recentLeads"] });
      await queryClient.invalidateQueries({ queryKey: ["dashboardData"] });

      if (leadRevenue.trim() !== "") {
        toast(<CustomToast type={"success"} title="Revenue Added" message="Revenue was added successfully." />);
      }
    } catch (error) {
      toast(<CustomToast type={"failed"} title="Add failed" message="Revenue could not be added. Please try again." />);
    }
  }

  async function handledeleteSelectedLead(leadId) {
    try {
      await deleteLead(leadId);
      await queryClient.invalidateQueries({
        queryKey: ["recentLeads"],
      });
      await queryClient.invalidateQueries({
        queryKey: ["dashboardData"],
      });
      toast(<CustomToast type={"success"} title="Lead Deleted" message="Lead was deleted successfully." />);
    } catch (error) {
      toast(<CustomToast type={"failed"} title="Delete Failed" message="Lead could not be deleted. Please try again." />);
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
      setEditedLead(null);
      const lead = await fetchLead(params);
      leadData.lead_id == null && setEditedLead(lead);
      setFoundLead(lead);
      setViewLead(true);
    } catch (error) {
      return;
    }
  }

  function formatDate(timestamp) {
    const date = new Date(timestamp);
    const day = date.getDate();

    const suffix = day % 10 === 1 && day !== 11 ? "st" : day % 10 === 2 && day !== 12 ? "nd" : day % 10 === 3 && day !== 13 ? "rd" : "th";

    return `${day}${suffix} ${date.toLocaleString("en-US", {
      month: "long",
    })}, ${date.getFullYear()}`;
  }

  const formatRevenue = (amount, locale, currency) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(amount);

  useEffect(() => {
    if (deleteSelectedLead[0] != null && deleteSelectedLead[1] == false) {
      handledeleteSelectedLead(deleteSelectedLead[0]);
    }
  }, deleteSelectedLead);

  useEffect(() => {
    setNewLead({ ...newLead, lead_source_id: 1, lead_status_id: 1 });
  }, [toggleAddLead]);

  useEffect(() => {
    if (isDuplicateEmail || isDuplicatePhone || deleteSelectedLead[1] || viewLead || toggleAddLead || showRevenueModal) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
  }, [isDuplicateEmail, isDuplicatePhone, deleteSelectedLead, viewLead, toggleAddLead, showRevenueModal]);

  window.addEventListener("resize", () => {
    if (window.innerHeight < 736) {
      setIsSmallHeight(true);
    } else {
      setIsSmallHeight(false);
    }
  });

  return (
    <div>
      {deleteSelectedLead[1] == true && (
        <div className="fixed h-screen w-screen top-0 left-0 backdrop-blur-xs z-999 px-5">
          <div className="w-full h-full flex justify-center items-center">
            <div className="bg-component-bg max-w-100 border border-component-border rounded-xl overflow-hidden">
              <div className="py-4 px-3 border-b border-component-border">
                <h3 className="font-bold text-primary text-[16px] mb-1">Are you absolutely sure?</h3>
                <p className="text-secondary text-[13px]">This action cannot be undone. This will permanently delete the lead from our servers.</p>
              </div>
              <div className="py-4 px-3 flex gap-x-2 justify-end">
                <button onClick={() => setdeleteSelectedLead([null, false])} className="text-sm! bg-red-bg p-2 text-theme-red font-bold rounded-md cursor-pointer">
                  Cancel
                </button>
                <button onClick={() => setdeleteSelectedLead((prev) => [prev[0], false])} className="text-sm! bg-green-bg p-2 text-theme-green font-bold rounded-md cursor-pointer">
                  Proceed
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {(isDuplicateEmail || isDuplicatePhone) && !blockSave && (
        <div className="fixed h-screen w-screen top-0 left-0 backdrop-blur-xs z-999 px-5  ">
          <div className="w-full h-full flex justify-center items-center">
            <div className="bg-component-bg relative w-full max-w-130 border border-component-border rounded-xl overflow-hidden">
              <div className="py-4 px-3 border-b border-component-border">
                <h3 className="font-bold text-primary text-[16px] mb-2">This lead already exists</h3>
                <p className="text-secondary text-[13px]">
                  {isDuplicateEmail && !isDuplicatePhone && <span className="text-wrap mt-0.5"> Another lead with same name and email already exists.</span>}
                  {!isDuplicateEmail && isDuplicatePhone && <span className="text-wrap mt-0.5"> Another lead with same name and phone number already exists.</span>}
                  {isDuplicateEmail && isDuplicatePhone && <span className="text-wrap mt-0.5"> Another lead with same name, email and phone number already exists.</span>}
                </p>
              </div>
              <div className="py-4 px-3">
                <div className="flex gap-x-2 justify-end">
                  <button
                    onClick={() => {
                      setIsDuplicateEmail(false), setIsDuplicatePhone(false), setEditedLead(leads.find((lead) => lead.lead_id == editedLead.lead_id));
                    }}
                    className="text-sm! bg-red-bg p-2 text-theme-red font-bold rounded-md cursor-pointer"
                  >
                    Discard Changes
                  </button>
                  <button
                    onClick={() => {
                      handleViewLead({ ...editedLead, lead_id: null }), setIsDuplicateEmail(false), setIsDuplicatePhone(false), setEditableRow();
                    }}
                    className="text-sm! bg-green-bg p-2 text-theme-green font-bold rounded-md cursor-pointer"
                  >
                    Edit Existing Lead
                  </button>
                  <button
                    onClick={() => {
                      setIsDuplicateEmail(false), setIsDuplicatePhone(false), setEditedLead(null), setEditableRow();
                    }}
                    className="text-primary! absolute top-2 right-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {viewLead && (
        <div className="fixed h-screen w-screen top-0 left-0 backdrop-blur-xs z-999 px-5">
          <div className={`w-full h-full py-10 flex justify-center ${isSmallHeight ? "items-starte" : "items-center"}`}>
            <div className="bg-input-bg relative w-full max-w-150 border border-component-border rounded-xl overflow-hidden overflow-y-auto">
              <div className="p-4 border-b border-component-border">
                {foundLead.isRepeatBuyer && (
                  <div className="relative pl-6 mb-5 flex items-center">
                    <p className="text-[#DA954B] text-[15px] leading-none mt-px font-bold">Repeat Buyer</p>
                    <span className="material-symbols-outlined text-[17px]! text-[#DA954B] absolute top-1/2 -translate-y-1/2 font-bold! left-0">crown</span>
                  </div>
                )}
                <form className="grid grid-cols-2 gap-x-3 gap-y-4 max-sm:grid-cols-1">
                  <div>
                    <div className="relative">
                      <label htmlFor="firstName" className="block text-primary font-bold mb-1 text-[14px]">
                        First Name
                      </label>
                      <input type="text" id="firstName" readOnly={editedLead ? false : true} className={`bg-input-bg w-full border border-component-border p-2 text-primary rounded-md pr-8 ${editedLead && !isDuplicateEmail && !isDuplicatePhone && editedLead?.first_name?.trim() != "" ? "focus:border-violet-bg" : ""} ${editedLead?.first_name?.trim() == "" || isDuplicateEmail || isDuplicatePhone ? "outline-theme-red outline-1" : "outline-none"} text-[14px]!`} placeholder={foundLead?.first_name ? foundLead.first_name : "John"} value={editedLead ? editedLead.first_name : foundLead?.first_name ?? ""} onChange={(e) => (setEditedLead({ ...editedLead, first_name: e.target.value }), setIsDuplicateEmail(false), setIsDuplicatePhone(false))} />
                      {editedLead && <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary!">edit</span>}
                    </div>
                    {editedLead?.first_name.trim() == "" && (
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
                      <input type="text" id="lastName" readOnly={editedLead ? false : true} className={`bg-input-bg w-full border border-component-border p-2 pr-8 ${editedLead ? "focus:border-violet-bg" : ""} text-primary rounded-md outline-none text-[14px]!`} placeholder={foundLead?.last_name ? foundLead.last_name : "Doe"} value={editedLead ? editedLead.last_name : foundLead?.last_name ?? ""} onChange={(e) => setEditedLead({ ...editedLead, last_name: e.target.value })} />
                      {editedLead && <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary!">edit</span>}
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
                        readOnly={editedLead ? false : true}
                        className={`bg-input-bg w-full border border-component-border p-2 pr-8 ${editedLead && !isDuplicateEmail && (editedLead?.phone?.trim() != "" || editedLead?.email.trim() != "") ? "focus:border-violet-bg" : ""} text-primary rounded-md ${(editedLead?.email?.trim() == "" && editedLead?.phone?.trim() == "") || isDuplicateEmail ? "outline-theme-red outline-1" : "outline-none"} text-[14px]!`}
                        placeholder={foundLead?.email ? foundLead.email : "johndoes@gmail.com"}
                        value={editedLead ? editedLead.email : foundLead?.email ?? ""}
                        onChange={(e) => {
                          setEditedLead({ ...editedLead, email: e.target.value }), setIsDuplicateEmail(false);
                        }}
                      />
                      {editedLead && <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary!">edit</span>}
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
                        readOnly={editedLead ? false : true}
                        className={`bg-input-bg w-full border border-component-border p-2 pr-8 ${editedLead && !isDuplicatePhone && (editedLead?.phone?.trim() != "" || editedLead?.email.trim() != "") ? "focus:border-violet-bg" : ""} text-primary rounded-md ${(editedLead?.phone?.trim() == "" && editedLead?.email?.trim() == "") || isDuplicatePhone ? "outline-theme-red outline-1" : "outline-none"} text-[14px]!`}
                        placeholder={foundLead?.phone ? foundLead.phone : "9999999999"}
                        value={editedLead ? editedLead.phone : foundLead?.phone ?? ""}
                        onChange={(e) => {
                          setEditedLead({ ...editedLead, phone: e.target.value }), setIsDuplicatePhone(false);
                        }}
                      />
                      {editedLead && <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary!">edit</span>}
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
                    <input type="text" id="CompanyName" readOnly={editedLead ? false : true} className={`bg-input-bg w-full border border-component-border p-2 pr-8 ${editedLead ? "focus:border-violet-bg" : ""} text-primary rounded-md outline-none text-[14px]!`} placeholder={foundLead?.company_name ? foundLead.company_name : userDetail.company} value={editedLead ? editedLead.company_name : foundLead?.company_name ?? ""} onChange={(e) => setEditedLead({ ...editedLead, company_name: e.target.value })} />
                    {editedLead && <span className="material-symbols-outlined absolute right-3 top-1/2 translate-y-1/2 text-[14px]! text-secondary!">edit</span>}
                  </div>

                  <div>
                    <label htmlFor="source" className="block text-primary font-bold mb-1 text-[14px]">
                      Source
                    </label>
                    <Combobox id="source" readOnly={editedLead ? false : true} autoHighlight items={leadSources} value={editedLead ? editedLead.lead_source_id : foundLead.lead_source_id} onValueChange={(value) => setEditedLead({ ...editedLead, lead_source_id: value })}>
                      <ComboboxChips ref={sourceAnchor}>
                        <ComboboxValue>
                          <React.Fragment>
                            <div className={`py-1.5 px-2 w-fit ${badgeColors[leadSources.find((source) => source.lead_source_id == (editedLead ? editedLead.lead_source_id : foundLead.lead_source_id))?.source_name].bg} rounded-md font-medium flex items-center gap-x-1`}>
                              <span className={`text-[11px] ${badgeColors[leadSources.find((source) => source.lead_source_id == (editedLead ? editedLead.lead_source_id : foundLead.lead_source_id))?.source_name].text} leading-none`}>{leadSources.find((source) => source.lead_source_id == (editedLead ? editedLead.lead_source_id : foundLead.lead_source_id))?.source_name}</span>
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
                    <Combobox id="status" readOnly={editedLead ? false : true} value={editedLead ? editedLead.lead_source_id : foundLead.lead_source_id} autoHighlight items={leadStatuses} onValueChange={(value) => setEditedLead({ ...editedLead, lead_status_id: value })}>
                      <ComboboxChips ref={statusAnchor}>
                        <ComboboxValue>
                          <React.Fragment>
                            <div className={`py-1.5 px-2 w-fit ${badgeColors[leadStatuses.find((status) => status.lead_status_id == (editedLead ? editedLead.lead_status_id : foundLead.lead_status_id))?.status_type].bg} rounded-md font-medium flex items-center gap-x-1`}>
                              <span className={`text-[11px] ${badgeColors[leadStatuses.find((status) => status.lead_status_id == (editedLead ? editedLead.lead_status_id : foundLead.lead_status_id))?.status_type].text} leading-none`}>{leadStatuses.find((status) => status.lead_status_id == (editedLead ? editedLead.lead_status_id : foundLead.lead_status_id))?.status_type}</span>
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
                  {foundLead.totalRevenue && (
                    <div className="col-span-2 max-sm:col-span-1">
                      <label htmlFor="totalRevenue" className="block text-primary font-bold mb-1 text-[14px]">
                        Lead LTV
                      </label>
                      <input type="text" readOnly id="totalRevenue" className={`cursor-not-allowed bg-input-bg w-full border border-component-border p-2 text-primary rounded-md outline-none text-[14px]!`} value={formatRevenue(foundLead.totalRevenue, `en-${dashboardData.isoCode}`, dashboardData.currencyCode)} />
                    </div>
                  )}
                  <div className={`${foundLead.repeated_on ? "" : "col-span-2 max-sm:col-span-1"}`}>
                    <label htmlFor="creationDate" className="block text-primary font-bold mb-1 text-[14px]">
                      First Seen
                    </label>
                    <input type="text" readOnly id="creationDate" className={`cursor-not-allowed bg-input-bg w-full border border-component-border p-2 text-primary rounded-md outline-none text-[14px]!`} value={formatDate(foundLead.created_at)} />
                  </div>
                  {foundLead.repeated_on && (
                    <div>
                      <label htmlFor="returnDate" className="block text-primary font-bold mb-1 text-[14px]">
                        Returned On
                      </label>
                      <input type="text" readOnly id="returnDate" className={`cursor-not-allowed bg-input-bg w-full border border-component-border p-2 text-primary rounded-md outline-none text-[14px]!`} value={formatDate(foundLead.repeated_on)} />
                    </div>
                  )}
                </form>
              </div>
              <div className="p-4">
                <div className="flex gap-x-2 justify-end">
                  <button
                    onClick={() => {
                      setViewLead(false), setIsDuplicateEmail(false), setIsDuplicatePhone(false), setFoundLead(null), setBlockSave(false);
                    }}
                    className="text-primary! absolute top-2 right-2 cursor-pointer"
                  >
                    <span className="material-symbols-outlined">close</span>
                  </button>
                  {editedLead != null && (
                    <button
                      onClick={() => {
                        setEditedLead(null), setIsDuplicateEmail(false), setIsDuplicatePhone(false), handleViewLead(foundLead);
                      }}
                      className="text-sm! min-w-18 bg-red-bg p-2 text-theme-red font-bold rounded-md cursor-pointer"
                    >
                      Discard
                    </button>
                  )}
                  {editedLead == null ? (
                    <button onClick={() => setEditedLead({ ...foundLead })} className="text-sm! min-w-18 bg-green-bg p-2 text-theme-green font-bold rounded-md cursor-pointer">
                      Edit
                    </button>
                  ) : (
                    <button
                      disabled={editedLead ? !allowSave(editedLead) : true}
                      onClick={() => {
                        setFoundLead({ ...editedLead }), handleSaveEdit();
                      }}
                      className="text-sm! min-w-18 bg-green-bg p-2 text-theme-green font-bold rounded-md cursor-pointer disabled:cursor-not-allowed!"
                    >
                      Save
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {toggleAddLead && (
        <div className="fixed h-screen w-screen top-0 left-0 backdrop-blur-xs z-999 px-5">
          <div className={`w-full h-full py-10 flex justify-center ${isSmallHeight ? "items-starte" : "items-center"}`}>
            <div className="bg-input-bg relative w-full max-w-150 border border-component-border rounded-xl overflow-hidden overflow-y-auto">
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
                    Save
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {showRevenueModal && (
        <div className="fixed h-screen w-screen top-0 left-0 backdrop-blur-xs z-999 px-5">
          <div className="w-full h-full flex justify-center items-center">
            <div className="bg-input-bg w-full max-w-130 border border-component-border rounded-xl overflow-hidden">
              <div className="py-4 px-3 border-b border-component-border">
                <h3 className="font-bold text-primary text-[16px] mb-1">Add Revenue</h3>
                <div className="relative">
                  <label htmlFor="revenue" className="block text-primary font-bold mb-1 text-[14px]">
                    Deal Size
                  </label>
                  <input type="number" id="revenue" className="bg-input-bg w-full border border-component-border p-2 focus:border-violet-bg outline-none text-primary rounded-md pr-8" placeholder="$ XX, XXX" value={leadRevenue} onChange={(e) => setLeadRevenue(e.target.value)} />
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

      <Table className="min-w-273">
        <TableHeader>
          <TableRow>
            <TableHead colSpan={7} className="py-3.5 px-5 hover:bg-component-bg">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-semibold text-primary">Recent Leads</h3>
                  <p className="text-xs text-secondary">Newest entries in your pipeline</p>
                </div>

                <button
                  onClick={() => {
                    if (editableRow) {
                      setEditableRow();
                      setEditedLead(null);
                    }
                    setToggleAddLead(true);
                  }}
                  className="py-1.75 px-3 bg-violet-bg text-white rounded-lg font-medium flex items-center gap-x-1"
                >
                  <span className="material-symbols-outlined text-[13px]! mb-0.5">person_add</span>
                  <span className="text-[11px] leading-none">Add Lead</span>
                </button>
              </div>
            </TableHead>
          </TableRow>

          <TableRow>
            <TableHead className="py-2.5 px-5 font-semibold text-secondary text-[11px]">LEAD ID</TableHead>
            <TableHead className="py-2.5 px-5 font-semibold text-secondary text-[11px]">LEAD</TableHead>
            <TableHead className="py-2.5 px-5 font-semibold text-secondary text-[11px]">COMPANY</TableHead>
            <TableHead className="py-2.5 px-5 font-semibold text-secondary text-[11px]">SOURCE</TableHead>
            <TableHead className="py-2.5 px-5 font-semibold text-secondary text-[11px]">STATUS</TableHead>
            <TableHead className="py-2.5 px-5 font-semibold text-secondary text-[11px]">TIME</TableHead>
            <TableHead className="text-right py-2.5"></TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {leads ? (
            leads.length > 0 ? (
              leads.map(
                (lead, index) =>
                  index < 10 && (
                    <TableRow key={lead.lead_id} className={`${editableRow == lead.lead_id ? "bg-hover-bg/50 dark:bg-hover-bg/12" : ""}`}>
                      <TableCell className="text-secondary text-[11px] px-5 py-4">L-{lead.lead_number}</TableCell>
                      <TableCell className="px-5 py-4">
                        {editableRow == lead.lead_id ? (
                          <div>
                            <div className="flex gap-x-1.5 mb-1.5">
                              <div className="relative w-fit">
                                <label htmlFor="firstName" className="hidden"></label>
                                {<input type="text" id="firstName" className={`bg-input-bg border border-component-border p-2 ${editedLead && !isDuplicateEmail && !isDuplicatePhone && editedLead?.first_name?.trim() != "" ? "focus:border-violet-bg" : ""} text-primary rounded-md ${editedLead.first_name?.trim() == "" ? "outline-theme-red outline-1" : "outline-none"} text-[13px]!`} size={lead.first_name.length + 5} placeholder={lead.first_name} value={editedLead.first_name ? editedLead.first_name : ""} onChange={(e) => setEditedLead({ ...editedLead, first_name: e.target.value })} />}
                                {editedLead && <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-[12px]! text-secondary!">edit</span>}
                              </div>

                              <div className="relative w-fit">
                                <label htmlFor="lastName" className="hidden"></label>
                                {<input type="text" id="lastName" className={`bg-input-bg border border-component-border p-2 ${editedLead ? "focus:border-violet-bg" : ""} text-primary outline-none rounded-md text-[13px]!`} size={lead.last_name ? lead.last_name.length + 5 : 10} placeholder={lead.last_name ? lead.last_name : "Doe"} value={editedLead.last_name ? editedLead.last_name : ""} onChange={(e) => setEditedLead({ ...editedLead, last_name: e.target.value })} />}
                                {editedLead && <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-[12px]! text-secondary!">edit</span>}
                              </div>
                            </div>
                            {editedLead.first_name.trim() == "" && (
                              <p className="text-[10px] flex items-center gap-x-1 leading-none text-theme-red my-2">
                                <span className="material-symbols-outlined text-[12px]! mb-0.5">info</span>First name is required
                              </p>
                            )}
                            <div className="relative w-fit">
                              <label htmlFor="email" className="hidden"></label>
                              <input type="email" id="email" className={`bg-input-bg border border-component-border p-2 ${editedLead && !isDuplicateEmail && (editedLead?.phone?.trim() != "" || editedLead?.email.trim() != "") ? "focus:border-violet-bg" : ""} text-primary block mb-1.5 ${editedLead.email?.trim() == "" && editedLead.phone?.trim() == "" ? "outline-theme-red outline-1" : "outline-none"} rounded-md text-[13px]!`} size={lead.email ? lead.email.length + 5 : 30} placeholder={lead.email ? lead.email : "johndoe@gmail.com"} value={editedLead.email ? editedLead.email : ""} onChange={(e) => setEditedLead({ ...editedLead, email: e.target.value })} />
                              {editedLead && <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-[12px]! text-secondary!">edit</span>}
                            </div>
                            <div className="relative w-fit">
                              <label htmlFor="phone" className="hidden"></label>

                              <input type="tel" id="phone" className={`bg-input-bg border border-component-border p-2 ${editedLead && !isDuplicatePhone && (editedLead?.phone?.trim() != "" || editedLead?.email?.trim() != "") ? "focus:border-violet-bg" : ""} text-primary block ${editedLead.email?.trim() == "" && editedLead.phone?.trim() == "" ? "outline-theme-red outline-1" : "outline-none"} rounded-md text-[12px]!`} size={lead.phone ? lead.phone.length + 5 : 20} placeholder={lead.phone ? lead.phone : "8279261028"} value={editedLead.phone ? editedLead.phone : ""} onChange={(e) => setEditedLead({ ...editedLead, phone: e.target.value })} />
                              {editedLead && <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-[12px]! text-secondary!">edit</span>}
                            </div>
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
                      <TableCell className="text-[13px] px-5 py-4 text-secondary">
                        {editableRow == lead.lead_id ? (
                          <div className="relative w-fit">
                            <label htmlFor="companyName" className="hidden"></label>
                            <input type="text" id="companyName" className={`bg-input-bg border border-component-border p-2 ${editedLead ? "focus:border-violet-bg" : ""} text-primary rounded-md outline-none text-[13px]!`} size={lead.company_name ? lead.company_name.length + 5 : 30} value={editedLead.company_name} placeholder={lead.company_name ? lead.company_name : userDetail?.company} onChange={(e) => setEditedLead({ ...editedLead, company_name: e.target.value })} />
                            {editedLead && <span className="material-symbols-outlined absolute right-2 top-1/2 -translate-y-1/2 text-[12px]! text-secondary!">edit</span>}
                          </div>
                        ) : (
                          lead.company_name && lead.company_name
                        )}
                      </TableCell>
                      <TableCell className="font-medium px-5 py-4">
                        {lead.lead_id == editableRow ? (
                          <Combobox autoHighlight items={leadSources} value={editedLead ? editedLead.lead_source_id : lead.lead_source_id} onValueChange={(value) => setEditedLead({ ...editedLead, lead_source_id: value })}>
                            <ComboboxChips ref={sourceAnchor}>
                              <ComboboxValue>
                                <React.Fragment>
                                  <div className={`py-1.5 px-2 w-fit ${badgeColors[leadSources.find((source) => source.lead_source_id == editedLead.lead_source_id)?.source_name].bg} rounded-md font-medium flex items-center gap-x-1`}>
                                    <span className={`text-[11px] ${badgeColors[leadSources.find((source) => source.lead_source_id === editedLead.lead_source_id)?.source_name].text} leading-none`}>{leadSources.find((source) => source.lead_source_id === editedLead.lead_source_id)?.source_name}</span>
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
                        ) : (
                          <div className={`py-1.5 px-2 ${badgeColors[leadSources.find((source) => source.lead_source_id === lead.lead_source_id)?.source_name].bg} w-fit rounded-md font-medium flex items-center gap-x-1`}>
                            <span className={`text-[11px] ${badgeColors[leadSources.find((source) => source.lead_source_id === lead.lead_source_id)?.source_name].text} leading-none`}>{leadSources.find((source) => source.lead_source_id === lead.lead_source_id)?.source_name}</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="font-medium px-5 py-4">
                        {lead.lead_id == editableRow ? (
                          <Combobox autoHighlight items={leadStatuses} value={editedLead ? editedLead.lead_status_id : lead.lead_status_id} onValueChange={(value) => setEditedLead({ ...editedLead, lead_status_id: value })}>
                            <ComboboxChips ref={statusAnchor}>
                              <ComboboxValue>
                                <React.Fragment>
                                  <div className={`py-1.5 px-2 w-fit ${badgeColors[leadStatuses.find((status) => status.lead_status_id == editedLead.lead_status_id)?.status_type].bg} rounded-md font-medium flex items-center gap-x-1`}>
                                    <span className={`text-[11px] ${badgeColors[leadStatuses.find((status) => status.lead_status_id === editedLead.lead_status_id)?.status_type].text} leading-none`}>{leadStatuses.find((status) => status.lead_status_id === editedLead.lead_status_id)?.status_type}</span>
                                  </div>
                                  <ComboboxChipsInput hidden />
                                </React.Fragment>
                              </ComboboxValue>
                              <span className="material-symbols-outlined font-medium! text-[22px]! text-secondary">keyboard_arrow_down</span>
                            </ComboboxChips>
                            <ComboboxContent anchor={statusAnchor}>
                              <ComboboxList className="cursor-pointer">
                                {leadStatuses.map((status) => (
                                  <ComboboxItem key={status.lead_status_id} value={status.lead_status_id}>
                                    {status.status_type}
                                  </ComboboxItem>
                                ))}
                              </ComboboxList>
                            </ComboboxContent>
                          </Combobox>
                        ) : (
                          <div className={`py-1.5 px-2 ${badgeColors[leadStatuses.find((status) => status.lead_status_id === lead.lead_status_id)?.status_type].bg} w-fit rounded-md font-medium flex items-center gap-x-1`}>
                            <span className={`text-[11px] ${badgeColors[leadStatuses.find((status) => status.lead_status_id === lead.lead_status_id)?.status_type].text} leading-none`}>{leadStatuses.find((status) => status.lead_status_id === lead.lead_status_id)?.status_type}</span>
                          </div>
                        )}
                      </TableCell>
                      <TableCell className="text-[12px] px-5 text-secondary">{timeAgo(lead.repeated_on && new Date(lead.repeated_on) > new Date(lead.created_at) ? lead.repeated_on : lead.created_at)}</TableCell>
                      <TableCell className="text-right px-5 py-4">
                        {editableRow != lead.lead_id ? (
                          <DropdownMenu>
                            <DropdownMenuTrigger
                              render={
                                <Button variant="action" size="icon" className="size-8">
                                  <span className="material-symbols-outlined text-[14px]! text-button-dot-color">more_horiz</span>
                                  <span className="sr-only">Open menu</span>
                                </Button>
                              }
                            />
                            <DropdownMenuContent align="end" className="hover:cursor-pointer">
                              <DropdownMenuItem onClick={() => (setEditableRow(lead.lead_id), setEditedLead({ ...lead }))} className="hover:cursor-pointer">
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  setTimeout(() => {
                                    if (editableRow) {
                                      setEditableRow();
                                      setEditedLead(null);
                                    }
                                    handleViewLead(lead);
                                  }, 0);
                                }}
                                className="hover:cursor-pointer"
                              >
                                View
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem
                                onClick={() => {
                                  setTimeout(() => {
                                    if (editableRow) {
                                      setEditableRow();
                                      setEditedLead(null);
                                    }
                                    setdeleteSelectedLead([lead.lead_id, true]);
                                  }, 0);
                                }}
                                className="hover:cursor-pointer"
                                variant="destructive"
                              >
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        ) : (
                          <div className="flex items-center gap-x-2 w-full justify-end">
                            <button disabled={!allowSave(editedLead)} onClick={() => handleSaveEdit()} className="py-1 px-2 font-medium text-theme-green text-[13px]! bg-green-bg rounded-md disabled:cursor-not-allowed!">
                              Save
                            </button>
                            <button
                              onClick={() => {
                                setEditableRow(), setIsDuplicateEmail(false), setIsDuplicatePhone(false), setEditedLead(null);
                              }}
                              className="py-1 px-2 font-medium text-theme-red text-[13px]! bg-red-bg rounded-md"
                            >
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
                <TableCell colSpan={7} className="px-5 py-4 text-center font-medium text-secondary">
                  No New Leads
                </TableCell>
              </TableRow>
            )
          ) : (
            <TableRow>
              <TableCell colSpan={7} className="px-5 py-4 text-center font-medium text-secondary">
                Error loading leads
              </TableCell>
            </TableRow>
          )}
        </TableBody>
        <TableFooter>
          <TableRow>
            <TableCell colSpan={7} className="py-2.5 px-5">
              <div className="flex items-center justify-between gap-x-5">
                {leads && <p className="text-[11px] text-secondary leading-normal">{`Showing ${leads.length > 0 ? (leads.length < 10 ? leads.length : "10") : "0"} of ${leads.length > 0 ? totalLeads : "0"} leads`}</p>}
                <Link to={"/leads"} className="flex items-center gap-x-1 ml-auto">
                  <span className="text-violet-bg font-bold text-[12px]">View All Leads</span>
                  <span className="material-symbols-outlined font-bold! text-violet-bg text-[12px]!">arrow_outward</span>
                </Link>
              </div>
            </TableCell>
          </TableRow>
        </TableFooter>
      </Table>
    </div>
  );
}
