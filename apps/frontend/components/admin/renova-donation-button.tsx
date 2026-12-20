"use client";

import { useState } from "react";
import { RiHeart3Line } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { Modal, ModalBody, ModalHeader } from "@/components/base/modal/modal";
import { CampaignDonationCard } from "@/components/campaigns/campaign-donation-card";
import { canDonateToCampaign, type Campaign } from "@/lib/campaigns";

/** El mismo aporte de cualquier donante, a nombre de Renova. */
export function RenovaDonationButton({ campaign }: { campaign: Campaign }) {
  const [open, setOpen] = useState(false);
  if (!open && !canDonateToCampaign(campaign)) return null;

  return (
    <>
      <Button
        size="small"
        leadingIcon={RiHeart3Line}
        onClick={() => setOpen(true)}
      >
        Donar como Renova
      </Button>
      <Modal isOpen={open} onOpenChange={setOpen} size="md">
        {({ close }) => (
          <>
            <ModalHeader
              title="Donar como Renova"
              description={`${campaign.title} · ${campaign.institution.name}. Cualquiera podrá ver este aporte.`}
            />
            <ModalBody>
              <CampaignDonationCard
                campaign={campaign}
                asRenova
                onClose={close}
              />
            </ModalBody>
          </>
        )}
      </Modal>
    </>
  );
}
