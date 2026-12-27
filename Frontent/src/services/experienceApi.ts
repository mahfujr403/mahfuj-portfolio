import { apiFetch } from "./apiClient";

export interface Role {
  title: string;
  place: string | null;
  /** Year and month, such as "2024-12". */
  start: string;
  /** Empty while the job goes on. */
  end: string | null;
  note: string | null;
  summary: string | null;
  points: string[];
}

export interface Employer {
  kind: string;
  organization: string;
  note: string | null;
  location: string | null;
  roles: Role[];
}

export async function fetchExperience() {
  const res = await apiFetch<{ data: Employer[] }>("api/v1/experience");
  return res.data;
}
