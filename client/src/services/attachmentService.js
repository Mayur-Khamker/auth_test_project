import apiClient from "./apiClient";

const downloadAttachment = async (attachment) => {
  const response = await apiClient.get(attachment.downloadPath, {
    responseType: "blob",
  });

  const mimeType =
    attachment.mimeType || response.headers["content-type"] || "application/octet-stream";
  const blob = new Blob([response.data], { type: mimeType });
  const objectUrl = window.URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = objectUrl;
  link.download = attachment.name || "attachment";
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(objectUrl);
};

export { downloadAttachment };
