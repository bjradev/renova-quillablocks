import { RiLockLine } from "@remixicon/react";
import { ButtonLink } from "@/components/base/buttons/button";

export interface InstitutionLockedNoticeProps {
  title: string;
  description: string;
  href: string;
  action: string;
}

export function InstitutionLockedNotice({
  title,
  description,
  href,
  action,
}: InstitutionLockedNoticeProps) {
  return (
    <section className="flex flex-col items-start gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-5">
      <span className="flex size-10 items-center justify-center rounded-full bg-background-secondary-default text-foreground-icon-secondary">
        <RiLockLine className="size-5" aria-hidden />
      </span>
      <div className="flex flex-col gap-1">
        <h2 className="text-headline-semibold text-text-primary">{title}</h2>
        <p className="text-body-regular text-text-secondary">{description}</p>
      </div>
      <ButtonLink href={href} variant="secondary" size="small">
        {action}
      </ButtonLink>
    </section>
  );
}
