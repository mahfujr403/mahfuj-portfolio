import { createRoot, hydrateRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "./app/App.tsx";
import { routes } from "./app/routes";
import { fillFromSavedContent } from "./services/savedContent";
import "./styles/index.css";

// Shared cache across the whole app: repeat navigations (e.g. going back to
// the homepage, or revisiting a project you already opened) are served from
// memory instead of re-hitting the API.
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes - matches backend Cache-Control
      gcTime: Infinity, // keep the saved texts for the whole visit
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

fillFromSavedContent(queryClient);

const root = document.getElementById("root")!;
const app = (
  <QueryClientProvider client={queryClient}>
    <App>
      <RouterProvider router={createBrowserRouter(routes)} />
    </App>
  </QueryClientProvider>
);

// The page is already in the HTML (entry-server.tsx) and React takes it over. It is drawn
// anew where the HTML is empty, and for a list of papers that the address filters or sorts.
if (root.hasChildNodes() && !/[?&](q|topic|sort)=/.test(window.location.search)) hydrateRoot(root, app);
else createRoot(root).render(app);
