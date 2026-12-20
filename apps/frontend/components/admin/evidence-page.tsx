"use client";

import { EvidenceTable } from "@/components/admin/evidence-table";
import { LoadError } from "@/components/campaigns/load-error";
import { useEvidence } from "@/hooks/use-admin";

export function EvidencePage() {
  const query = useEvidence();
  const { data, error, refetch } = query;

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">
          Evidencias y pagos
        </h1>
        <p className="text-body-regular text-text-secondary">
          Revisa los archivos de cada entregable, libera su pago y consulta lo
          que ya se pagó o se devolvió.
        </p>
      </div>
      {error ? (
        <LoadError message={error.message} onRetry={() => void refetch()} />
      ) : !data ? (
        <div
          aria-busy
          className="h-64 rounded-3xl bg-background-secondary-default"
        />
      ) : (
        <EvidenceTable items={data} />
      )}
    </div>
  );
}
