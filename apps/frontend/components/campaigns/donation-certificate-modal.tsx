"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { usePollar } from "@pollar/react";
import { RiLockLine } from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import { FormAlert } from "@/components/base/form/form-alert";
import { Input } from "@/components/base/input/input";
import {
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
} from "@/components/base/modal/modal";
import { Select, SelectItem } from "@/components/base/select/select";
import { ButtonSpinner } from "@/components/base/spinner/spinner";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { useRefreshCampaigns } from "@/hooks/use-campaigns";
import { issueDonationCertificate } from "@/lib/campaign-api";
import { DOCUMENT_TYPES } from "@/lib/schemas/responsible-schema";

const HOLDER_TYPES = [...DOCUMENT_TYPES, { id: "NIT", label: "NIT" }];

/** Pide a nombre de quién va el certificado. Se emite una sola vez por donación. */
export function DonationCertificateModal({
  donationId,
  onClose,
}: {
  donationId: string;
  onClose: () => void;
}) {
  const router = useRouter();
  const { getClient } = usePollar();
  const { user } = useInstitutionSession();
  const refresh = useRefreshCampaigns();
  const profile = user?.profile;
  const [holderName, setHolderName] = useState(
    profile ? `${profile.firstName} ${profile.lastName}`.trim() : "",
  );
  const [documentType, setDocumentType] = useState(
    profile?.documentType ?? "CC",
  );
  const [documentNumber, setDocumentNumber] = useState(
    profile?.documentNumber ?? "",
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function issue() {
    if (pending) return;
    setPending(true);
    setError(null);
    try {
      await issueDonationCertificate(getClient(), donationId, {
        holderName,
        documentType,
        documentNumber,
      });
      await refresh();
      router.push(`/donaciones/certificado/${donationId}`);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "No pudimos emitir el certificado.",
      );
      setPending(false);
    }
  }

  return (
    <Modal
      isOpen
      size="md"
      isDismissable={!pending}
      onOpenChange={(isOpen) => {
        if (!isOpen && !pending) onClose();
      }}
    >
      <ModalHeader
        title="Certificado de donación"
        description="Escribe los datos como deben aparecer. Después no se pueden cambiar."
        closeLabel="Cerrar"
      />
      <ModalBody className="flex flex-col gap-4 py-4">
        <Input
          label="Nombre completo o razón social"
          placeholder="Ej. Ana Ruiz"
          autoComplete="name"
          isRequired
          maxLength={160}
          value={holderName}
          onChange={setHolderName}
        />
        <div className="grid grid-cols-1 items-start gap-4 sm:grid-cols-2">
          <Select
            label="Tipo de documento"
            isRequired
            selectedKey={documentType}
            onSelectionChange={(key) => {
              if (key != null) setDocumentType(String(key));
            }}
            className="w-full"
          >
            {HOLDER_TYPES.map((type) => (
              <SelectItem key={type.id} id={type.id}>
                {type.label}
              </SelectItem>
            ))}
          </Select>
          <Input
            label="Número de documento"
            placeholder="Sin puntos ni espacios"
            isRequired
            maxLength={20}
            value={documentNumber}
            onChange={setDocumentNumber}
          />
        </div>
        <p className="flex items-start gap-2 text-caption-1-regular text-text-secondary">
          <RiLockLine
            className="mt-0.5 size-3.5 shrink-0 text-foreground-icon-secondary"
            aria-hidden
          />
          <span>
            Estos datos solo los ven tú y Renova. Nunca van a la blockchain.
          </span>
        </p>
        {error ? <FormAlert message={error} /> : null}
      </ModalBody>
      <ModalFooter>
        <Button variant="secondary" disabled={pending} onClick={onClose}>
          Cancelar
        </Button>
        <Button
          leadingIcon={pending ? ButtonSpinner : undefined}
          aria-busy={pending || undefined}
          onClick={() => void issue()}
        >
          Emitir certificado
        </Button>
      </ModalFooter>
    </Modal>
  );
}
