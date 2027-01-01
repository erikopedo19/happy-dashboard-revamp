import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "sonner";
import "./index.css";
import { AuthProvider } from "@/contexts/AuthContext";
import { BrowserRouter } from "react-router-dom";
import { ReportContent } from "@/components/ReportContent";
import { useHiddenAccounts } from "@/lib/contentSafety";
import { withoutHidden } from "@/lib/contentSafetyRules";

function Demo() {
  const { hidden } = useHiddenAccounts();
  const items = withoutHidden([{ id: "s1", by: "11111111-1111-1111-1111-111111111111", t: "Story from Fade Lab" }, { id: "s2", by: "22222222-2222-2222-2222-222222222222", t: "Story from Sharp Cuts" }], hidden, (i) => i.by);
  return (
    <div className="min-h-screen bg-background p-6 text-foreground">
      {items.map((i) => (
        <div key={i.id} data-testid={i.id} className="mb-3 flex items-center justify-between rounded-2xl border border-border p-3">
          <span>{i.t}</span>
          <ReportContent type="story" id={i.id} authorId={i.by} className="bg-foreground/10" />
        </div>
      ))}
    </div>
  );
}
createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={new QueryClient()}><BrowserRouter><AuthProvider><Demo /><Toaster /></AuthProvider></BrowserRouter></QueryClientProvider>,
);
