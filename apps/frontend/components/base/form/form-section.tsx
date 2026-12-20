import type { ReactNode } from "react";
import { cx } from "@/utils/cx";

export interface FormSectionProps {
  title: string;
  description?: string;
  action?: ReactNode;
  /** Render a subtle dashed divider above this section instead of wrapping in a card. */
  divided?: boolean;
  className?: string;
  children: ReactNode;
}

export function FormSection({
  title,
  description,
  action,
  divided = false,
  className,
  children,
}: FormSectionProps) {
  return (
    <section
      className={cx(
        "flex min-w-0 flex-col gap-5",
        divided && "border-t border-dashed border-separator-border pt-7",
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <h2 className="text-headline-semibold text-text-primary">{title}</h2>
          {description ? (
            <p className="text-body-2-regular text-text-secondary">
              {description}
            </p>
          ) : null}
        </div>
        {action ? <div className="shrink-0">{action}</div> : null}
      </div>
      {children}
    </section>
  );
}
