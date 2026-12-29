import type { ReactNode } from "react";
import { Toaster } from "./components/ui/sonner";

/** The browser and the build give their own router as children. */
export default function App({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Toaster />
    </>
  );
}
