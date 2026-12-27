import type { Blog } from "../types/blog";
import { apiFetch } from "./apiClient";

export async function fetchArticles(): Promise<Blog[]> {
  return await apiFetch<Blog[]>("api/v1/blogs");
}
