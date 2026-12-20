"use client";

import { CloseButton } from "@/components/base/buttons/close-button";
import { InstitutionSidePanel } from "@/components/institution/institution-side-panel";

export function InstitutionWalletSheet({ onClose }: { onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <button
        type="button"
        aria-label="Cerrar billetera"
        className="absolute inset-0 bg-background-full/70"
        onClick={onClose}
      />
      <div className="absolute inset-0 flex flex-col p-3">
        <div className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-3xl border border-border-button-white bg-background-secondary-default p-[5px] shadow-sidebar">
          <InstitutionSidePanel
            headerEnd={
              <CloseButton
                aria-label="Cerrar billetera"
                size="md"
                onClick={onClose}
              />
            }
          />
        </div>
      </div>
    </div>
  );
}
