import { apiFetch } from "./apiClient";

export async function submitContact(payload: any) {
  return await apiFetch("api/v1/contact", { method: "POST", body: JSON.stringify(payload) });
}
