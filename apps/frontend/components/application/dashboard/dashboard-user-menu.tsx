"use client";

import { useTemplateCopy, useTemplateLanguageSelector } from "@/components/foundations/template-copy/template-copy";

import { useDirection } from "@/components/foundations/direction/direction";
import { useRouter } from "next/navigation";
import { useState, useSyncExternalStore, type ReactNode } from "react";
import { RiLogoutBoxRLine, RiUserSmileLine } from "@remixicon/react";
import {
  Button as AriaButton,
  Dialog as AriaDialog,
  DialogTrigger as AriaDialogTrigger,
  Popover as AriaPopover,
} from "react-aria-components";
import { Avatar } from "@/components/base/avatar/avatar";
import { ChevronUpDownSmall } from "@/components/foundations/icons/chevrons";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { cx } from "@/utils/cx";

function Collapsible({ collapsed, children }: { collapsed: boolean; children: ReactNode }) {
  const localize = useTemplateCopy();
  return localize((
    <span
      className={cx(
        "flex min-w-0 items-center overflow-hidden transition-[max-width,opacity,filter] duration-300 ease-in-out",
        collapsed ? "max-w-0 opacity-0 blur-[3px]" : "max-w-40 opacity-100 blur-0",
      )}
    >
      {children}
    </span>
  ));
}

export function AccountMenuContent({ onSelect }: { onSelect: () => void }) {
  const localize = useTemplateCopy();
  const languageSelector = useTemplateLanguageSelector();
  const router = useRouter();
  const { account, logout } = useInstitutionSession();

  return localize((
    <>
      <div className="flex w-full flex-col gap-1 pt-1">
        <span className="px-2 text-body-medium text-text-secondary">Institución</span>
        <div className="flex w-full items-center gap-2 rounded-2lg px-2 py-1.5">
          <Avatar size="xs" color="lime" initials={account?.initials ?? "IN"} />
          <span className="truncate text-body-medium text-text-primary">
            {account?.name ?? "Institución"}
          </span>
        </div>
      </div>

      <div className="-mx-1 my-1 h-px bg-border-button-default" />

      <div className="flex w-full flex-col gap-1 p-0.5">
        <AriaButton
          type="button"
          onPress={() => {
            onSelect();
            router.push("/panel");
          }}
          className="flex w-full cursor-pointer items-center gap-2 rounded-2lg px-2 py-1.5 text-start outline-none transition-colors hover:bg-background-primary-hover focus-visible:bg-background-primary-hover"
        >
          <RiUserSmileLine className="size-5 shrink-0 text-foreground-icon-secondary" aria-hidden />
          <span className="truncate text-body-medium text-text-primary">Ver perfil</span>
        </AriaButton>
        <AriaButton
          type="button"
          onPress={() => {
            onSelect();
            logout();
            router.push("/iniciar-sesion");
          }}
          className="flex w-full cursor-pointer items-center gap-2 rounded-2lg px-2 py-1.5 text-start outline-none transition-colors hover:bg-background-primary-hover focus-visible:bg-background-primary-hover"
        >
          <RiLogoutBoxRLine className="size-5 shrink-0 text-foreground-icon-secondary" aria-hidden />
          <span className="truncate text-body-medium text-text-primary">Cerrar sesión</span>
        </AriaButton>
      </div>
      {languageSelector}
    </>
  ));
}

export function DashboardUserMenu({
  collapsed = false,
  suppressHover = false,
  onHoverSuppressionEnd,
  avatarClassName,
}: {
  collapsed?: boolean;
  suppressHover?: boolean;
  onHoverSuppressionEnd?: () => void;
  avatarClassName?: string;
}) {
  const localize = useTemplateCopy();
  const direction = useDirection();
  const { account } = useInstitutionSession();
  const [isOpen, setIsOpen] = useState(false);
  const isMobile = useSyncExternalStore(
    (listener) => {
      const query = window.matchMedia("(max-width: 639px)");
      query.addEventListener("change", listener);
      return () => query.removeEventListener("change", listener);
    },
    () => window.matchMedia("(max-width: 639px)").matches,
    () => false,
  );
  const name = account?.name ?? "Institución";

  return localize((
    <AriaDialogTrigger isOpen={isOpen} onOpenChange={setIsOpen}>
      <AriaButton
        aria-label={name}
        onPointerLeave={() => {
          if (suppressHover) onHoverSuppressionEnd?.();
        }}
        className={cx(
          "relative flex min-w-0 cursor-pointer items-center gap-2 rounded-full outline-none",
          "focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:ring-offset-2",
          "before:pointer-events-none before:absolute before:-inset-x-1.5 before:-inset-y-[5px] before:rounded-full before:border-2 before:border-transparent before:transition-colors before:duration-150",
          !suppressHover && "hover:before:border-border-sidebar-profile-hover",
          collapsed && "w-9 justify-center gap-0 before:-inset-x-[3px]",
        )}
      >
        <Avatar
          size="md"
          color="lime"
          initials={account?.initials ?? "IN"}
          className={avatarClassName}
        />
        <Collapsible collapsed={collapsed}>
          <span className="flex items-center gap-0.5">
            <span className="text-body-medium whitespace-nowrap text-text-primary">{name}</span>
            <ChevronUpDownSmall className="size-4 shrink-0 text-foreground-icon-tertiary" />
          </span>
        </Collapsible>
      </AriaButton>

      <AriaPopover
        placement={isMobile ? "bottom start" : direction === "rtl" ? "left top" : "right top"}
        offset={8}
        className={cx(
          "w-[265px] max-w-[calc(100vw-32px)] origin-top-left overflow-y-auto",
          "rounded-[14px] border border-border-button-default bg-background-primary-default p-1 shadow-dropdown",
          "transition duration-150 ease-out",
          "data-[entering]:opacity-0 data-[entering]:scale-95 data-[entering]:blur-[2px]",
          "data-[exiting]:opacity-0 data-[exiting]:scale-95 data-[exiting]:blur-[2px]",
        )}
      >
        <AriaDialog aria-label="Menú de la institución" className="flex flex-col outline-none">
          <AccountMenuContent onSelect={() => setIsOpen(false)} />
        </AriaDialog>
      </AriaPopover>
    </AriaDialogTrigger>
  ));
}
