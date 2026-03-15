import axios from "axios";
import { API_BASE } from "./imageApi";
import { authHeaders } from "../utils/auth";

const authApi = axios.create({
  baseURL: `${API_BASE}/api/auth`,
});

export async function registerUser(payload) {
  const { data } = await authApi.post("/register", payload);
  return data;
}

export async function loginUser(payload) {
  const { data } = await authApi.post("/login", payload);
  return data;
}

export async function fetchMe() {
  const { data } = await authApi.get("/me", { headers: authHeaders() });
  return data;
}
