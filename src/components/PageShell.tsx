/** Aqueous Atelier: shared page frame that maintains reliable routes and a clear booking escape path. */
import type { PropsWithChildren } from "react";
import { Footer } from "@/components/Footer";
import { NavBar } from "@/components/NavBar";

export function PageShell({ children }: PropsWithChildren) {
  return (
    <div className="min-h-screen overflow-x-clip bg-[#FAFCFC] text-[#102B46]">
      <NavBar />
      <main className="page-frame">{children}</main>
      <Footer />
    </div>
  );
}
