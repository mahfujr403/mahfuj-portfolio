// Runs only while the site is built (scripts/page-html.mjs): turns a page into HTML,
// so search engines and AI tools can read it without running JavaScript.
import { text } from "node:stream/consumers";
import { PassThrough } from "node:stream";
import { renderToPipeableStream } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createStaticHandler, createStaticRouter, StaticRouterProvider } from "react-router";
import App from "./app/App";
import { routes } from "./app/routes";
import { fillFromSavedContent } from "./services/savedContent";
import { SITE } from "./services/pageMeta";

export async function render(path: string) {
  const { query, dataRoutes } = createStaticHandler(routes);
  const context = await query(new Request(SITE + path));
  if (context instanceof Response) throw new Error(`${path}: unexpected redirect`);

  const queryClient = new QueryClient({ defaultOptions: { queries: { gcTime: Infinity } } });
  fillFromSavedContent(queryClient);

  return new Promise<string>((resolve, reject) => {
    const { pipe } = renderToPipeableStream(
      <QueryClientProvider client={queryClient}>
        <App>
          <StaticRouterProvider router={createStaticRouter(dataRoutes, context)} context={context} hydrate={false} />
        </App>
      </QueryClientProvider>,
      {
        // The whole page in one piece. Otherwise React adds scripts that the security policy blocks.
        progressiveChunkSize: Infinity,
        onAllReady: () => resolve(text(pipe(new PassThrough()))),
        onError: reject,
      },
    );
  });
}
