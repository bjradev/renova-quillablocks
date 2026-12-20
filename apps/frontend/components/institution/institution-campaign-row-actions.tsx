"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { usePollar } from "@pollar/react";
import {
  RiDeleteBinLine,
  RiEditLine,
  RiEyeLine,
  RiMore2Fill,
} from "@remixicon/react";
import {
  Dropdown,
  DropdownGroup,
  DropdownItem,
  DropdownPopover,
  DropdownTrigger,
} from "@/components/base/dropdown/dropdown";
import { AlertDialog } from "@/components/base/modal/modal";
import { Tooltip, TooltipTrigger } from "@/components/base/tooltip/tooltip";
import { useRefreshCampaigns } from "@/hooks/use-campaigns";
import { deleteCampaignDraft } from "@/lib/campaign-api";
import type { Campaign } from "@/lib/campaigns";
import { cx } from "@/utils/cx";

export function InstitutionCampaignRowActions({
  campaign,
}: {
  campaign: Campaign;
}) {
  const router = useRouter();
  const { getClient } = usePollar();
  const refreshCampaigns = useRefreshCampaigns();
  const [menuOpen, setMenuOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const isDraft = campaign.status === "draft";

  function openCampaign() {
    setMenuOpen(false);
    router.push(
      isDraft
        ? `/panel/campanas/nueva?draft=${campaign.id}`
        : `/panel/campanas/${campaign.id}`,
    );
  }

  return (
    <>
      <Dropdown isOpen={menuOpen} onOpenChange={setMenuOpen}>
        <TooltipTrigger delay={200}>
          <DropdownTrigger
            aria-label={`Acciones de ${campaign.title}`}
            className={cx(
              "relative inline-flex size-8 shrink-0 items-center justify-center rounded-lg",
              "border border-border-button-default bg-background-primary-default text-foreground-icon-primary shadow-xs",
              "transition-[background-color,border-color,box-shadow,color] duration-150 ease",
              "hover:border-border-button-hover hover:bg-background-primary-hover",
              menuOpen && "border-border-button-active bg-background-primary-active",
            )}
          >
            <RiMore2Fill className="size-[18px] shrink-0" aria-hidden />
          </DropdownTrigger>
          <Tooltip size="md">Acciones</Tooltip>
        </TooltipTrigger>
        <DropdownPopover
          aria-label={`Acciones de ${campaign.title}`}
          placement="bottom end"
          variant="compact"
          className="w-[200px]"
        >
          <DropdownGroup>
            <DropdownItem onSelect={openCampaign}>
              {isDraft ? (
                <RiEditLine
                  className="size-[18px] shrink-0 text-foreground-icon-secondary"
                  aria-hidden
                />
              ) : (
                <RiEyeLine
                  className="size-[18px] shrink-0 text-foreground-icon-secondary"
                  aria-hidden
                />
              )}
              <span className="truncate text-body-medium whitespace-nowrap text-text-primary">
                {isDraft ? "Continuar" : "Ver campaña"}
              </span>
            </DropdownItem>
            {isDraft ? (
              <DropdownItem
                onSelect={() => {
                  setMenuOpen(false);
                  setDeleteOpen(true);
                }}
              >
                <RiDeleteBinLine
                  className="size-[18px] shrink-0 text-foreground-icon-secondary"
                  aria-hidden
                />
                <span className="truncate text-body-medium whitespace-nowrap text-text-primary">
                  Eliminar
                </span>
              </DropdownItem>
            ) : null}
          </DropdownGroup>
        </DropdownPopover>
      </Dropdown>
      <AlertDialog
        isOpen={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="¿Eliminar este borrador?"
        description={`“${campaign.title}” se quitará de tus campañas. Esta acción no se puede deshacer.`}
        confirmLabel="Eliminar borrador"
        cancelLabel="Cancelar"
        onConfirm={async () => {
          await deleteCampaignDraft(getClient(), campaign.id);
          await refreshCampaigns();
        }}
      />
    </>
  );
}
