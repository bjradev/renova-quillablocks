"use client";

import {
  useId,
  useState,
  type ComponentType,
  type KeyboardEvent as ReactKeyboardEvent,
  type ReactNode,
} from "react";
import { RiCalendar2Fill, RiWallet3Fill } from "@remixicon/react";
import { Button as AriaButton } from "react-aria-components";
import { InstitutionCalendarPanel } from "@/components/institution/institution-calendar-panel";
import { InstitutionWalletPanel } from "@/components/institution/institution-wallet-panel";
import { cx } from "@/utils/cx";

type SidePanelSection = "wallet" | "calendar";

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

interface SidePanelTab {
  key: SidePanelSection;
  label: string;
  icon: IconComponent;
}

const SIDE_PANEL_TABS: SidePanelTab[] = [
  { key: "wallet", label: "Billetera", icon: RiWallet3Fill },
  { key: "calendar", label: "Calendario", icon: RiCalendar2Fill },
];

// Same geometry, shadow, and motion tokens as BoardUI DashboardSidebar NavTabList.
const TAB_GAP = 2;
const TAB_THUMB_SHADOW =
  "shadow-[0_3px_4px_0_rgb(0_0_0/0.04),0_1px_0_0_rgb(0_0_0/0.05)]";
const TAB_MORPH =
  "duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none";

export function InstitutionSidePanel({
  headerEnd,
}: {
  headerEnd?: ReactNode;
}) {
  const baseId = useId();
  const [section, setSection] = useState<SidePanelSection>("wallet");
  const activeIndex = SIDE_PANEL_TABS.findIndex((tab) => tab.key === section);
  const count = SIDE_PANEL_TABS.length;
  const totalGaps = TAB_GAP * 2 + (count - 1) * TAB_GAP;
  const thumbWidth = `calc((100% - ${totalGaps}px) / ${count})`;
  const thumbStart = `calc(${TAB_GAP}px + ${activeIndex} * ((100% - ${totalGaps}px) / ${count} + ${TAB_GAP}px))`;

  const idFor = (part: "tab" | "panel", key: SidePanelSection) =>
    `${baseId}-${part}-${key}`;

  const onKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const forward =
      getComputedStyle(event.currentTarget).direction === "rtl"
        ? "ArrowLeft"
        : "ArrowRight";
    const back = forward === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
    const next =
      event.key === forward
        ? (activeIndex + 1) % count
        : event.key === back
          ? (activeIndex + count - 1) % count
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? count - 1
              : -1;
    if (next < 0) return;
    event.preventDefault();
    setSection(SIDE_PANEL_TABS[next].key);
    event.currentTarget
      .querySelectorAll<HTMLElement>('[role="tab"]')
      [next]?.focus();
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-1.5 pb-1.5">
        <div className="relative min-w-0 flex-1 rounded-[18px] bg-background-tertiary-default">
          <span
            aria-hidden
            className={cx(
              "pointer-events-none absolute top-0.5 h-8 rounded-2xl bg-foreground-full",
              TAB_THUMB_SHADOW,
              "transition-[inset-inline-start,width]",
              TAB_MORPH,
            )}
            style={{
              insetInlineStart: thumbStart,
              width: thumbWidth,
            }}
          />
          <div
            role="tablist"
            aria-label="Panel de la organización"
            aria-orientation="horizontal"
            onKeyDown={onKeyDown}
            className="relative flex w-full items-center gap-0.5 p-0.5"
          >
            {SIDE_PANEL_TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = tab.key === section;
              return (
                <AriaButton
                  key={tab.key}
                  id={idFor("tab", tab.key)}
                  aria-controls={idFor("panel", tab.key)}
                  excludeFromTabOrder={!isActive}
                  onPress={() => setSection(tab.key)}
                  render={(domProps) => (
                    <button
                      {...domProps}
                      role="tab"
                      aria-selected={isActive}
                    />
                  )}
                  className={cx(
                    "group flex h-8 flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-2xl px-2 outline-none",
                    "transition-colors",
                    TAB_MORPH,
                    "focus-visible:ring-2 focus-visible:ring-border-focus-ring focus-visible:ring-inset",
                    !isActive && "hover:bg-background-tertiary-hover/55",
                  )}
                >
                  <Icon
                    className={cx(
                      "size-5 shrink-0 transition-colors duration-150 ease",
                      isActive
                        ? "text-foreground-icon-sidebar-tab"
                        : "text-foreground-icon-tertiary group-hover:text-foreground-icon-secondary",
                    )}
                    aria-hidden
                  />
                  <span
                    className={cx(
                      "text-body-medium whitespace-nowrap transition-colors duration-150 ease",
                      isActive
                        ? "text-text-primary"
                        : "text-text-secondary group-hover:text-text-primary",
                    )}
                  >
                    {tab.label}
                  </span>
                </AriaButton>
              );
            })}
          </div>
        </div>
        {headerEnd}
      </div>

      <div className="grid min-h-0 flex-1 overflow-hidden">
        <div
          role="tabpanel"
          id={idFor("panel", "wallet")}
          aria-labelledby={idFor("tab", "wallet")}
          inert={section !== "wallet" || undefined}
          className={cx(
            "col-start-1 row-start-1 min-h-0 overflow-hidden transition-opacity ease-out motion-reduce:transition-none",
            section === "wallet"
              ? "opacity-100 delay-100 duration-300"
              : "pointer-events-none opacity-0 duration-150",
          )}
        >
          <InstitutionWalletPanel />
        </div>
        <div
          role="tabpanel"
          id={idFor("panel", "calendar")}
          aria-labelledby={idFor("tab", "calendar")}
          inert={section !== "calendar" || undefined}
          className={cx(
            "col-start-1 row-start-1 min-h-0 overflow-hidden transition-opacity ease-out motion-reduce:transition-none",
            section === "calendar"
              ? "opacity-100 delay-100 duration-300"
              : "pointer-events-none opacity-0 duration-150",
          )}
        >
          <InstitutionCalendarPanel />
        </div>
      </div>
    </div>
  );
}
