import React, { useEffect, useState } from "react";
import { useQueryClient, useQuery } from "@tanstack/react-query";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/shadcn/select";
import { getCredentialIcon } from "../data/appIcons";
import { credentialFields, credentialRedirect } from "../data/credentialFields";
import { fetchIntegrations, fetchCredentialTypes, fetchCredentialSchema, fetchCreateCredential, fetchUpdateCredential, fetchDeleteCredential, fetchOAuthUrl, fetchDisconnectCredential } from "../api/automation";

import { toast } from "react-toastify";
import CustomToast from "./CustomToast";

const Integrations = ({ openModal, setOpenModal }) => {
  const { data: integrations = [], isLoading: integrationsLoading, isError: integrationsError } = useQuery({ queryKey: ["integrations"], queryFn: fetchIntegrations });

  const [credentialModal, setCredentialModal] = useState(null);
  const [credentialTypes, setCredentialTypes] = useState([]);
  const [oauthRedirectUrl, setOauthRedirectUrl] = useState("");
  const [selectedCredentialType, setSelectedCredentialType] = useState("");
  const [credentialSchema, setCredentialSchema] = useState(null);
  const [credentialName, setCredentialName] = useState("");
  const [credentialData, setCredentialData] = useState({});
  const [missingFields, setMissingFields] = useState({});
  const [credentialLoading, setCredentialLoading] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [missingName, setMissingName] = useState(false);
  const [editingCredential, setEditingCredential] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [deleteCredentialModal, setDeleteCredentialModal] = useState(false);
  const [loadingCredentialId, setLoadingCredentialId] = useState(null);
  const [oauthInProgress, setOauthInProgress] = useState(false);

  const queryClient = useQueryClient();

  async function handleContinue() {
    if (!selectedCredentialType) return;

    setCredentialLoading(true);
    setCredentialData({});
    setMissingFields({});

    try {
      const response = await fetchCredentialSchema(selectedCredentialType);
      setCredentialSchema(response);
      setCredentialModal("configure");
    } catch {
    } finally {
      setCredentialLoading(false);
    }
  }

  async function handleCreateCredential() {
    const fields = credentialFields[selectedCredentialType] || [];
    const errors = {};

    fields.forEach((field) => {
      errors[field.key] = !credentialData[field.key]?.trim();
    });

    setMissingName(!credentialName.trim());
    setMissingFields(errors);

    if (!credentialName.trim() || Object.values(errors).some(Boolean)) return;

    setCredentialLoading(true);

    try {
      await fetchCreateCredential({
        name: credentialName.trim(),
        type: selectedCredentialType,
        data: Object.fromEntries(fields.map((field) => [field.key, credentialData[field.key].trim()])),
      });

      await queryClient.invalidateQueries({ queryKey: ["integrations"] });
      closeCredentialModal();
      toast(<CustomToast type={"success"} title="Credential Created" message="Credential created successfully." />);
    } catch {
      toast(<CustomToast type={"failed"} title="Credential Creation Failed" message="Credential could not be created. Please try again." />);
    } finally {
      setCredentialLoading(false);
    }
  }

  async function handleEditCredential(integration) {
    setCredentialLoading(true);

    try {
      const [schemaResponse, typesResponse] = await Promise.all([fetchCredentialSchema(integration.type), fetchCredentialTypes()]);

      setCredentialTypes(typesResponse.types || []);
      setOauthRedirectUrl(typesResponse.oauthRedirectUrl || "");

      setEditingCredential(integration);
      setSelectedCredentialType(integration.type);
      setCredentialSchema(schemaResponse);
      setCredentialName(integration.name);
      setCredentialData({});
      setMissingName(false);
      setMissingFields({});
      setCredentialModal("configure");
    } catch {
    } finally {
      setCredentialLoading(false);
    }
  }

  async function handleUpdateCredential() {
    if (!credentialName.trim()) {
      setMissingName(true);
      return;
    }

    const fields = credentialFields[selectedCredentialType] || [];

    const updatedData = Object.fromEntries(fields.filter((field) => credentialData[field.key]?.trim()).map((field) => [field.key, credentialData[field.key].trim()]));

    setUpdateLoading(true);

    try {
      await fetchUpdateCredential(editingCredential.id, {
        name: credentialName.trim(),
        ...(Object.keys(updatedData).length > 0 && { data: updatedData }),
      });

      await queryClient.invalidateQueries({ queryKey: ["integrations"] });
      closeCredentialModal();
      toast(<CustomToast type={"success"} title="Credential Updated" message="Credential edited successfully." />);
    } catch {
      toast(<CustomToast type={"failed"} title="Credential Update Failed" message="Credential could not be updated. Please try again." />);
    } finally {
      setUpdateLoading(false);
    }
  }

  async function handleConnectOAuthAccount(integration) {
    if (!integration?.id) return;

    const oauthWindow = window.open("about:blank", "OAuthConnection", "width=500,height=700,left=100,top=150");

    if (!oauthWindow) {
      toast(<CustomToast type="failed" title="Popup Blocked" message="Please allow pop-ups to connect your account." />);
      return;
    }

    setOauthInProgress(true);
    setLoadingCredentialId(integration.id);

    try {
      const authUrl = await fetchOAuthUrl(integration.id);
      oauthWindow.location.href = authUrl;
    } catch (error) {
      oauthWindow.close();
      setOauthInProgress(false);
      setLoadingCredentialId(null);

      toast(<CustomToast type="failed" title="Account Connection Failed" message="Account could not be connected. Please try again." />);
    }
  }

  async function handleDisconnectCredential(integration) {
    if (!integration?.id) return;

    setLoadingCredentialId(integration.id);

    try {
      await fetchDisconnectCredential(integration.id);

      await queryClient.invalidateQueries({
        queryKey: ["integrations"],
      });
      toast(<CustomToast type={"success"} title="Account Disconnected" message="Account disconnected successfully." />);
    } catch {
      toast(<CustomToast type={"failed"} title="Account Disconnection Failed" message="Account could not be disconnected. Please try again." />);
    } finally {
      setLoadingCredentialId(null);
    }
  }

  async function handleDeleteCredential() {
    if (!editingCredential?.id) return;
    setIsLoading(true);
    setCredentialLoading(true);
    try {
      await fetchDeleteCredential(editingCredential.id);
      await queryClient.invalidateQueries({ queryKey: ["integrations"] });
      closeCredentialModal();
      setIsLoading(false);
      toast(<CustomToast type={"success"} title="Credential Deleted" message="Credential deleted successfully." />);
    } catch (error) {
      setIsLoading(false);
      toast(<CustomToast type={"failed"} title="Credential Deletion Failed" message="Credential could not be deleted. Please try again." />);
    } finally {
      setIsLoading(false);
      setCredentialLoading(false);
    }
  }

  function closeCredentialModal() {
    setCredentialModal(null);
    setSelectedCredentialType("");
    setCredentialSchema(null);
    setCredentialName("");
    setCredentialData({});
    setEditingCredential(null);
    setMissingName(false);
    setMissingFields({});
    setCredentialLoading(false);
    setOpenModal(false);
    setDeleteCredentialModal(false);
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

  function timeOn(timestamp) {
    return new Date(timestamp).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "long",
    });
  }

  useEffect(() => {
    const handleWindowClick = () => {
      if (deleteCredentialModal) {
        setDeleteCredentialModal(false);
        return;
      }
      if (credentialModal && deleteCredentialModal == false) {
        setCredentialModal(null);
        setSelectedCredentialType("");
        setCredentialSchema(null);
        setCredentialName("");
        setCredentialData({});
        setMissingName(false);
        setMissingFields({});
        setCredentialLoading(false);
        setOpenModal(false);
        setEditingCredential(null);
        return;
      }
    };

    window.addEventListener("click", handleWindowClick);

    return () => {
      window.removeEventListener("click", handleWindowClick);
    };
  }, [credentialModal, deleteCredentialModal]);

  useEffect(() => {
    if (openModal) {
      setCredentialModal("select");
      setEditingCredential(null);
      setSelectedCredentialType("");
      setCredentialSchema(null);
      setCredentialName("");
      setCredentialData({});
      setMissingName(false);
      setMissingFields({});

      async function loadCredentialTypes() {
        try {
          setCredentialLoading(true);
          const response = await fetchCredentialTypes();
          setCredentialTypes(response.types || []);
          setOauthRedirectUrl(response.oauthRedirectUrl || "");
        } catch {
        } finally {
          setCredentialLoading(false);
        }
      }

      loadCredentialTypes();
    }
  }, [openModal]);

  useEffect(() => {
    if (!oauthInProgress) return;

    let isChecking = false;

    const handleFocus = async () => {
      if (isChecking) return;
      isChecking = true;

      try {
        await queryClient.invalidateQueries({ queryKey: ["integrations"] });
        const result = await queryClient.fetchQuery({ queryKey: ["integrations"], queryFn: fetchIntegrations });
        const integration = result?.find((item) => item.id === loadingCredentialId);

        setOauthInProgress(false);
        setLoadingCredentialId(null);

        if (integration?.connected) {
          toast(<CustomToast type="success" title="Account Connected" message="Account was connected successfully." />);
        }
      } catch {
        toast(<CustomToast type="failed" title="Account Connection Failed" message="Account could not be connected. Please try again." />);
      } finally {
        isChecking = false;
      }
    };

    window.addEventListener("focus", handleFocus);
    return () => {
      window.removeEventListener("focus", handleFocus);
    };
  }, [oauthInProgress, queryClient, loadingCredentialId]);

  if (integrationsLoading) {
    return (
      <div className="absolute top-1/2 left-1/2 -translate-1/2">
        <span className="material-symbols-outlined animate-spin text-[40px]! text-theme-purple font-bold!">progress_activity</span>
      </div>
    );
  }

  if (integrationsError) {
    return (
      <div className="dashboard-error flex h-full my-auto items-center justify-center">
        <p className="text-secondary text-sm">Failed to load data. Please try again.</p>
      </div>
    );
  }
  return (
    <div>
      {deleteCredentialModal && (
        <div className="fixed h-screen w-screen top-0 left-0 backdrop-blur-xs z-9999 px-5">
          <div className="w-full h-full flex justify-center items-center">
            <div onClick={(e) => e.stopPropagation()} className="bg-component-bg max-w-100 border border-component-border rounded-xl overflow-hidden shadow-theme-shadow">
              <div className="py-4 px-3 border-b border-component-border">
                <h3 className="font-bold text-primary text-[16px] mb-1">Are you absolutely sure?</h3>
                <p className="text-secondary text-[13px]">This action cannot be undone. This will permanently delete the credential from our servers.</p>
              </div>
              <div className="py-4 px-3 flex gap-x-2 justify-end">
                <button onClick={() => setDeleteCredentialModal(false)} className="text-sm! bg-red-bg p-2 text-theme-red font-bold rounded-md cursor-pointer">
                  Cancel
                </button>
                <button
                  onClick={() => {
                    handleDeleteCredential(), setDeleteCredentialModal(false);
                  }}
                  className="text-sm! bg-green-bg p-2 text-theme-green font-bold rounded-md cursor-pointer"
                >
                  Proceed
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      {isLoading && (
        <div>
          <div className="fixed w-screen h-screen top-0 left-0 backdrop-blur-xs z-999999"></div>
          <div className="w-fit fixed top-1/2 left-1/2 -translate-1/2 z-9999999">
            <span className="material-symbols-outlined animate-spin text-[40px]! text-theme-purple font-bold!">progress_activity</span>
          </div>
        </div>
      )}
      {credentialModal && (
        <div className="fixed h-screen w-screen top-0 left-0 backdrop-blur-xs z-999 px-5">
          <div className="w-full h-full flex justify-center items-center">
            <div onClick={(e) => e.stopPropagation()} className="py-4 px-3 bg-component-bg w-full max-w-100 border border-component-border rounded-xl overflow-hidden shadow-theme-shadow relative">
              <div className="mb-3 flex items-center justify-between">
                <p className="font-bold text-primary text-[16px]">{credentialModal === "select" ? "Add New Credential" : editingCredential ? "Edit Credential" : "Configure Credential"}</p>
                {editingCredential && (
                  <button onClick={() => setDeleteCredentialModal(true)} disabled={credentialLoading} className="text-theme-red! absolute top-2.75 right-10 cursor-pointer disabled:opacity-50">
                    <span className="material-symbols-outlined text-[18px]!">delete</span>
                  </button>
                )}
                <button onClick={closeCredentialModal} className="text-primary! absolute top-2 right-2 cursor-pointer">
                  <span className="material-symbols-outlined">close</span>
                </button>
              </div>

              {credentialModal === "select" && (
                <div className="flex flex-col gap-4">
                  <div>
                    <label className="mb-1 block text-sm text-secondary">Credential Type</label>
                    <Select value={selectedCredentialType} onValueChange={(value) => setSelectedCredentialType(value)}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select integration type" className="text-sm! text-primary" />
                      </SelectTrigger>
                      <SelectContent side="bottom" sideOffset={4} align="start" alignItemWithTrigger={false} className="z-9999 top-0 left-0">
                        <SelectItem value="googleDriveOAuth2Api">Google Drive OAuth2 Api</SelectItem>
                        <SelectItem value="googleSheetsOAuth2Api">Google Sheets OAuth2 Api</SelectItem>
                        <SelectItem value="googleSheetsTriggerOAuth2Api">Google Sheets Trigger OAuth2 Api</SelectItem>
                        <SelectItem value="slackApi">Slack Api</SelectItem>
                        <SelectItem value="slackOAuth2Api">Slack OAuth2 Api</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              )}

              {credentialModal === "configure" && credentialSchema && (
                <div className="flex flex-col gap-4">
                  <div>
                    <label className="mb-1 block text-sm text-secondary">
                      Credential Name
                      <span className="text-theme-red ml-1">*</span>
                    </label>

                    <input
                      required={!editingCredential}
                      type="text"
                      value={credentialName}
                      onChange={(event) => {
                        setCredentialName(event.target.value);
                        setMissingName(false);
                      }}
                      className={`w-full rounded-lg border ${missingName ? "border-theme-red" : "border-component-border"} bg-transparent p-2 outline-none text-primary text-sm!`}
                      placeholder="Enter credential name"
                    />

                    {missingName && <p className="text-theme-red text-[10px] pl-1 mt-2">Credential name cannot be empty</p>}
                  </div>

                  {credentialRedirect[selectedCredentialType] && (
                    <div>
                      <label className="mb-1 block text-sm text-secondary">OAuth Redirect URL</label>
                      <input type="text" value={oauthRedirectUrl || ""} readOnly className="w-full select-none rounded-lg border border-component-border bg-secondary/10 p-2 outline-none text-primary text-sm! cursor-pointer" />
                    </div>
                  )}

                  <form autoComplete="off">
                    {(credentialFields[selectedCredentialType] || []).map((field) => (
                      <div key={field.key}>
                        <label className="mb-1 block text-sm text-secondary">
                          {field.label}
                          <span className="text-theme-red ml-1">*</span>
                        </label>

                        <input
                          required={!editingCredential}
                          type={field.type}
                          name={`integration_${selectedCredentialType}_${field.key}`}
                          autoComplete={field.type === "password" ? "new-password" : "off"}
                          spellCheck={false}
                          value={credentialData[field.key] || ""}
                          onChange={(event) => {
                            setCredentialData((previous) => ({
                              ...previous,
                              [field.key]: event.target.value,
                            }));

                            setMissingFields((previous) => ({
                              ...previous,
                              [field.key]: false,
                            }));
                          }}
                          className={`w-full rounded-lg border ${missingFields[field.key] ? "border-theme-red" : "border-component-border"} bg-transparent p-2 outline-none text-primary text-sm!`}
                          placeholder={editingCredential ? `Leave blank to keep current ${field.label}` : field.placeholder}
                        />

                        {missingFields[field.key] && <p className="text-theme-red text-[10px] pl-1 mt-2">{field.label} cannot be empty</p>}
                      </div>
                    ))}
                  </form>
                </div>
              )}

              <div className="mt-6 flex justify-end gap-2">
                {credentialModal === "configure" && (
                  <button
                    onClick={() => {
                      if (editingCredential) {
                        closeCredentialModal();
                      } else {
                        setCredentialModal("select");
                        setMissingName(false);
                        setMissingFields({});
                        setCredentialData({});
                      }
                    }}
                    className="text-sm! bg-red-bg p-2 text-theme-red font-bold rounded-md cursor-pointer flex items-center gap-2"
                  >
                    Back
                  </button>
                )}

                <button onClick={credentialModal === "select" ? handleContinue : editingCredential ? handleUpdateCredential : handleCreateCredential} disabled={credentialModal === "select" ? credentialLoading || !selectedCredentialType : editingCredential ? updateLoading : credentialLoading} className="text-sm! bg-green-bg p-2 text-theme-green font-bold rounded-md cursor-pointer inline-flex items-center gap-2 disabled:cursor-not-allowed">
                  <span>{credentialModal === "select" ? "Continue" : "Save"}</span>
                  {(credentialModal === "select" ? credentialLoading : editingCredential ? updateLoading : credentialLoading) && <span className="material-symbols-outlined animate-spin text-[14px]! text-secondary">progress_activity</span>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-3 gap-2.5 max-xl:grid-cols-2 max-md:grid-cols-1">
        {integrations.map((integration) => {
          const { key, icon } = getCredentialIcon(integration.type);

          return (
            <div key={integration.id} onClick={() => handleEditCredential(integration)} className="bg-component-bg p-5 rounded-[12px] border border-component-border cursor-pointer shadow-theme-shadow">
              <div className="flex gap-x-2.5 items-center mb-2.75 max-md:flex-wrap">
                <div className="flex-none w-10 rounded-[12px] overflow-hidden max-md:w-8">
                  <img src={icon} alt={key} className="w-full h-full object-contain" />
                </div>

                <div className={`rounded-[16px] px-1.75 py-1 hidden max-md:block ml-auto my-auto ${integration.connected == true ? "bg-green-bg" : "bg-red-bg"}`}>
                  {integration.connected == true ? (
                    <div className="flex gap-x-1 items-center">
                      <span className="material-symbols-outlined text-[12px]! leading-none! text-theme-green">check_circle</span>
                      <p className="text-theme-green font-semibold text-[12px]">Connected</p>
                    </div>
                  ) : (
                    <div className="flex gap-x-1 items-center">
                      <span className="material-symbols-outlined text-[12px]! leading-none! text-theme-red">x_circle</span>
                      <p className="text-theme-red font-semibold text-[12px]">Disconnected</p>
                    </div>
                  )}
                </div>

                <div className="flex grow items-start gap-x-2 justify-between max-md:w-full max-md:mt-3">
                  <div>
                    <p className="text-primary text-[14px] font-semibold">{integration.name}</p>
                    <p className="text-secondary text-[12px]">{key || ""}</p>
                  </div>

                  <div className={`rounded-[16px] px-1.75 py-1 max-md:hidden ${integration.connected == true ? "bg-green-bg" : "bg-red-bg"}`}>
                    {integration.connected == true ? (
                      <div className="flex gap-x-1 items-center">
                        <span className="material-symbols-outlined text-[12px]! leading-none! text-theme-green">check_circle</span>
                        <p className="text-theme-green font-semibold text-[12px]">Connected</p>
                      </div>
                    ) : (
                      <div className="flex gap-x-1 items-center">
                        <span className="material-symbols-outlined text-[12px]! leading-none! text-theme-red">x_circle</span>
                        <p className="text-theme-red font-semibold text-[12px]">Disconnected</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <p className="text-secondary text-[12px] mb-2.75">{integration.type}</p>

              <div className="h-1 border-t border-component-border mb-2.75"></div>

              <div className="flex gap-x-3.75 justify-between items-center max-md:flex-wrap">
                <div className="flex gap-x-3.75 max-md:w-full max-md:mb-3">
                  <div>
                    <p className="text-primary text-[12px]">Last Updated</p>
                    <p className="text-secondary text-[12px]">{timeAgo(integration.updatedAt)}</p>
                  </div>

                  <div>
                    <p className="text-primary text-[12px]">Created On</p>
                    <p className="text-secondary text-[12px]">{timeOn(integration.createdAt)}</p>
                  </div>
                </div>
                {credentialRedirect[integration.type] === true && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      integration.connected ? handleDisconnectCredential(integration) : handleConnectOAuthAccount(integration);
                    }}
                    disabled={loadingCredentialId === integration.id}
                    className={`flex items-center disabled:opacity-50 rounded-[8px] p-2 cursor-pointer ${integration.connected ? "bg-secondary/10" : "bg-green-bg"} max-md:ml-auto`}
                  >
                    <span className={`text-[12px]! leading-none! ${integration.connected ? "text-secondary" : "text-theme-green"}`}>{integration.connected ? "Disconnect" : "Connect"}</span>
                    {loadingCredentialId === integration.id && <span className="material-symbols-outlined animate-spin text-[14px]! ml-2">progress_activity</span>}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Integrations;
