"use client";

import { CampaignsTable } from "@/components/admin/campaigns-table";
import { LoadError } from "@/components/campaigns/load-error";
import { useReviewCampaigns } from "@/hooks/use-campaigns";

export function ReviewPage() {
  const query = useReviewCampaigns();
  const { data, error, refetch } = query;

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">Campañas</h1>
        <p className="text-body-regular text-text-secondary">
          Revisa las solicitudes, sigue las campañas publicadas y consulta el
          historial. Al aprobar firmas el fondo protegido.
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
        <CampaignsTable items={data} />
      )}
    </div>
  );
}
