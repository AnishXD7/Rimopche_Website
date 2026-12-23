import type { ReactNode } from "react";

/** A plain text page. `draft` shows a note until the owner approves the words. */
export default function Draft({ title, draft = false, children }: { title: string; draft?: boolean; children: ReactNode }) {
  return (
    <div className="wrap page page--narrow">
      <h1 className="title title--page">{title}</h1>
      {draft && <p className="draft">Draft. The shop owner has not approved this page yet.</p>}
      <div className="prose">{children}</div>
    </div>
  );
}
