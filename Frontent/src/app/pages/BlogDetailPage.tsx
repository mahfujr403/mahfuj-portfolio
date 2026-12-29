import { Link, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { isNotFound } from "../../services/apiClient";
import savedArticles from "../../data/articles.json";
import { Badge } from "../components/ui/badge";
import { Button } from "../components/ui/button";
import { fetchBlogBySlug, fetchCommentsByBlogId } from "../../services/blogApi";
import { sizedImage } from "../../services/images";
import { safeHtml } from "../../services/safeHtml";
import type { Blog, Comment } from "../../types/blog";
import { usePageMeta } from "../hooks/usePageMeta";

/** "May 1, 2026". The day comes from the saved date, so every time zone shows the same. */
function formatDate(date: string) {
  return new Date(date.slice(0, 10)).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" });
}

function CommentText({ comment }: { comment: Comment }) {
  return (
    <li className="border-l-2 border-border pl-4">
      <p className="text-sm font-semibold text-foreground">{comment.author}</p>
      <p className="text-xs text-muted-foreground">{formatDate(comment.createdAt)}</p>
      <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{comment.content}</p>
      {(comment.replies ?? []).length > 0 && (
        <ul className="mt-3 space-y-3">
          {comment.replies!.map((reply) => <CommentText key={reply.id} comment={reply} />)}
        </ul>
      )}
    </li>
  );
}

export default function BlogDetailPage() {
  const { slug = "" } = useParams();
  // The saved article shows at once. The server's newer text replaces it.
  const { data, error, isLoading, refetch } = useQuery({
    queryKey: ["blog", slug],
    queryFn: () => fetchBlogBySlug(slug),
    initialData: (savedArticles as Record<string, unknown>)[slug] as Blog | undefined,
    initialDataUpdatedAt: 0,
  });
  // A saved copy must not outlive an article that was deleted.
  const isMissing = isNotFound(error);
  const blog = isMissing ? undefined : data;
  // Older comments only. Visitors cannot post until the owner can approve comments first.
  const { data: comments } = useQuery({
    queryKey: ["blog-comments", blog?.id],
    queryFn: () => fetchCommentsByBlogId(blog!.id),
    enabled: Boolean(blog),
  });

  usePageMeta(
    blog?.title ?? "Article",
    blog?.summary,
    { hidden: isMissing },
  );

  if (isLoading) {
    return (
      <div className="min-h-screen pt-8 sm:pt-10 pb-20" role="status">
        <span className="sr-only">Loading the article</span>
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-20 animate-pulse">
          <div className="h-8 w-2/3 bg-secondary/60 rounded-md mb-4" />
          <div className="h-4 w-full bg-secondary/40 rounded-md" />
        </div>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="min-h-screen pt-8 sm:pt-10 pb-20 px-4">
        <div className="max-w-3xl mx-auto px-6 py-20 text-center bg-card border border-border rounded-lg">
          <h1 className="text-2xl font-bold font-display text-foreground mb-3">
            {isMissing ? "Article not found" : "The article did not load"}
          </h1>
          <p className="text-sm text-muted-foreground mb-6">
            {isMissing ? "This article does not exist." : "The server may still be starting. Please try again in a minute."}
          </p>
          {isMissing ? (
            <Button asChild>
              <Link to="/#articles">Back to Writing</Link>
            </Button>
          ) : (
            <Button type="button" onClick={() => refetch()}>Try again</Button>
          )}
        </div>
      </div>
    );
  }

  const facts = [blog.author, blog.publishedDate && formatDate(blog.publishedDate), blog.readTime].filter(Boolean);

  return (
    <div className="min-h-screen pt-8 sm:pt-10 pb-20">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          to="/#articles"
          className="inline-flex items-center gap-2 min-h-7 text-sm font-medium text-muted-foreground hover:text-primary transition-colors mb-7 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          <span>Back to Writing</span>
        </Link>

        <article>
          <header className="mb-8 pb-8 border-b border-border">
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {[blog.category, ...(blog.tags ?? [])].filter(Boolean).map((tag) => <Badge key={tag}>{tag}</Badge>)}
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold font-display text-foreground tracking-tight mb-4 leading-tight">
              {blog.title}
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">{blog.summary}</p>
            <p className="mt-4 text-xs font-mono text-muted-foreground">{facts.join(" · ")}</p>
          </header>

          {blog.imageUrl && (
            <img
              src={sizedImage(blog.imageUrl, 1400)}
              alt=""
              className="w-full aspect-[2/1] object-cover rounded-lg border border-border mb-8"
            />
          )}

          <div className="article text-base" dangerouslySetInnerHTML={{ __html: safeHtml(blog.content || "") }} />
        </article>

        {comments && comments.length > 0 && (
          <section className="mt-12 pt-8 border-t border-border">
            <h2 className="text-lg font-bold font-display text-foreground mb-4">Comments ({comments.length})</h2>
            <ul className="space-y-4">
              {comments.map((comment) => <CommentText key={comment.id} comment={comment} />)}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}
