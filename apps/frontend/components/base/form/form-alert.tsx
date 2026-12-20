import { RiErrorWarningLine } from "@remixicon/react";
import { cx } from "@/utils/cx";

export interface FormAlertProps {
  message: string;
  className?: string;
}

export function FormAlert({ message, className }: FormAlertProps) {
  return (
    <div
      role="alert"
      className={cx(
        "flex items-start gap-2.5 rounded-2lg bg-background-tertiary-error/70 px-3.5 py-2.5 text-body-2-medium text-text-error-primary",
        className,
      )}
    >
      <RiErrorWarningLine className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>{message}</span>
    </div>
  );
}
