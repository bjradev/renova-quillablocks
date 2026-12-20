import type { ReactNode } from "react";
import { RiAlertLine } from "@remixicon/react";

/** Aviso que un donante debe leer antes de confiar en la organización. */
export function InstitutionNotice({ children }: { children: ReactNode }) {
  return (
    <p className="flex items-start gap-2 rounded-2xl bg-status-yellow-background p-4 text-body-medium text-status-yellow-text">
      <RiAlertLine className="size-5 shrink-0" aria-hidden />
      <span className="min-w-0">{children}</span>
    </p>
  );
}
