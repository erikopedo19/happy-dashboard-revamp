import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

/** Shared frame for the public legal pages (privacy, account deletion). */
export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  const navigate = useNavigate();
  // Opened straight from a store listing there is no page to go back to.
  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate("/"));

  return (
    <div className="h-[100dvh] overflow-y-auto bg-background text-foreground">
      <header className="sticky top-0 z-10 border-b border-border/40 bg-background/80 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-2xl items-center gap-2 px-4">
          <button
            onClick={goBack}
            className="inline-flex h-11 w-11 items-center justify-center rounded-full transition hover:bg-foreground/5"
            aria-label="Back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <h1 className="text-lg font-semibold">{title}</h1>
        </div>
      </header>
      <main className="mx-auto max-w-2xl space-y-7 px-6 py-8 text-sm leading-relaxed text-foreground/80">
        {children}
        <p className="pt-4 text-xs text-foreground/50">Last updated: {updated}</p>
      </main>
    </div>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-2">
      <h2 className="text-base font-semibold text-foreground">{title}</h2>
      {children}
    </section>
  );
}

export function LegalList({ items }: { items: ReactNode[] }) {
  return (
    <ul className="list-disc space-y-1.5 pl-5">
      {items.map((item, i) => (
        <li key={i}>{item}</li>
      ))}
    </ul>
  );
}

export const LEGAL_EMAIL = "hello@cutzioo.com";

export function LegalEmail() {
  return (
    <a className="font-medium text-foreground underline underline-offset-2" href={`mailto:${LEGAL_EMAIL}`}>
      {LEGAL_EMAIL}
    </a>
  );
}
