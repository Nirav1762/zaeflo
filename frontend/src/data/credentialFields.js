export const credentialFields = {
  googleDriveOAuth2Api: [
    { key: "clientId", label: "Client ID", placeholder: "Enter Client ID", type: "text" },
    { key: "clientSecret", label: "Client Secret", placeholder: "Enter Client Secret", type: "password" },
  ],

  googleSheetsOAuth2Api: [
    { key: "clientId", label: "Client ID", placeholder: "Enter Client ID", type: "text" },
    { key: "clientSecret", label: "Client Secret", placeholder: "Enter Client Secret", type: "password" },
  ],

  googleSheetsTriggerOAuth2Api: [
    { key: "clientId", label: "Client ID", placeholder: "Enter Client ID", type: "text" },
    { key: "clientSecret", label: "Client Secret", placeholder: "Enter Client Secret", type: "password" },
  ],

  slackApi: [
    { key: "accessToken", label: "Access Token", placeholder: "Enter Access Token", type: "password" },
    { key: "signatureSecret", label: "Signature Secret", placeholder: "Enter Signature Secret", type: "password" },
  ],
  slackOAuth2Api: [
    { key: "clientId", label: "Client ID", placeholder: "Enter Client ID", type: "text" },
    { key: "clientSecret", label: "Client Secret", placeholder: "Enter Client Secret", type: "password" },
    { key: "signatureSecret", label: "Signature Secret", placeholder: "Enter Signature Secret", type: "password" },
  ],
};

export const credentialRedirect = {
  googleDriveOAuth2Api: true,
  googleSheetsOAuth2Api: true,
  googleSheetsTriggerOAuth2Api: true,
  slackOAuth2Api: true,

  slackApi: false,
};
