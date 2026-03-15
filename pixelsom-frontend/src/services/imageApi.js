import axios from "axios";
import { authHeaders } from "../utils/auth";

export const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:5000";

const api = axios.create({
  baseURL: `${API_BASE}/api`,
});

export async function fetchImages(params = {}) {
  const { data } = await api.get("/images", { params });
  return data;
}

export async function fetchImageById(id) {
  const { data } = await api.get(`/images/${id}`);
  return data;
}

export async function fetchRelatedImages(id) {
  const { data } = await api.get(`/images/${id}/related`);
  return data;
}

export async function purchaseImage(id) {
  const { data } = await api.post(`/images/${id}/purchase`, {}, { headers: authHeaders() });
  return data;
}

export async function checkImageAccess(id) {
  const { data } = await api.get(`/images/${id}/access`, { headers: authHeaders() });
  return data;
}

export async function createLicensedImage(payload) {
  const { data } = await api.post("/images", payload, { headers: authHeaders() });
  return data;
}

export async function fetchMyUploadedImages() {
  const { data } = await api.get("/images/mine/list", { headers: authHeaders() });
  return data;
}

export async function deleteMyImage(id) {
  const { data } = await api.delete(`/images/${id}`, { headers: authHeaders() });
  return data;
}

export async function updateMyImage(id, payload) {
  const { data } = await api.put(`/images/${id}`, payload, { headers: authHeaders() });
  return data;
}

export async function downloadImageFile(id) {
  const response = await api.get(`/images/${id}/download-file`, {
    headers: authHeaders(),
    responseType: "blob",
  });

  const disposition = response.headers["content-disposition"] || "";
  const fileNameMatch = disposition.match(/filename="?([^\"]+)"?/i);
  const fileName = fileNameMatch?.[1] || `image-${id}.jpg`;

  const blobUrl = window.URL.createObjectURL(response.data);
  const link = document.createElement("a");
  link.href = blobUrl;
  link.setAttribute("download", fileName);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(blobUrl);
}
