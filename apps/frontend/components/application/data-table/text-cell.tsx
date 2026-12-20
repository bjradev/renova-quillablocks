import type { ReactNode } from "react";

/** Celda con un dato y, debajo, su detalle. */
export function TextCell({
  children,
  detail,
}: {
  children: ReactNode;
  detail?: ReactNode;
}) {
  return (
    <div className="flex min-w-0 flex-col gap-0.5">
      <span className="text-body-medium text-text-primary tabular-nums">
        {children}
      </span>
      {detail ? (
        <span className="text-caption-1-medium text-text-secondary tabular-nums">
          {detail}
        </span>
      ) : null}
    </div>
  );
}
