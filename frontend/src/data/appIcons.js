export const icons = {
  slack: "/slack-logo.svg",
  google: "/google-logo.svg",
  pushover: "/pushover-logo.svg",
  n8n: "/n8n-logo.svg",
  facebook: "/facebook-logo.svg",
};

export const getCredentialIcon = (credentialType = "") => {
  const type = credentialType.toLowerCase();

  const provider = Object.keys(icons).find((key) => type.includes(key));

  return {
    key: provider || "default",
    icon: provider ? icons[provider] : "/icons/default.svg",
  };
};
