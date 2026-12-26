import { Blog, Comment } from "../types/blog";
import { apiFetch } from "./apiClient";

/**
 * Fetch all blogs from the database
 */
export async function fetchAllBlogs(): Promise<Blog[]> {
  try {
    return await apiFetch<Blog[]>("api/v1/blogs");
  } catch (error) {
    console.error("Error fetching blogs:", error);
    throw error;
  }
}

/**
 * Fetch a single blog by slug
 */
export async function fetchBlogBySlug(slug: string): Promise<Blog | null> {
  try {
    return await apiFetch<Blog>(`api/v1/blogs/${slug}`);
  } catch (error) {
    console.error(`Error fetching blog with slug ${slug}:`, error);
    throw error;
  }
}

/**
 * Fetch comments for a specific blog
 */
export async function fetchCommentsByBlogId(blogId: string): Promise<Comment[]> {
  try {
    return await apiFetch<Comment[]>(`api/v1/blogs/${blogId}/comments`);
  } catch (error) {
    console.error(`Error fetching comments for blog ${blogId}:`, error);
    throw error;
  }
}
