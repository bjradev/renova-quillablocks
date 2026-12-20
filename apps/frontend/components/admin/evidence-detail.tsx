"use client";

import { RiArrowLeftLine } from "@remixicon/react";
import { EvidenceReviewItem } from "@/components/admin/evidence-review-item";
import { ButtonLink } from "@/components/base/buttons/button";
import { LoadError } from "@/components/campaigns/load-error";
import { useEvidence } from "@/hooks/use-admin";

export function EvidenceDetail({ id }: { id: string }) {
  const query = useEvidence();
  const item = query.data?.find((entry) => entry.id === id);

  return (
    <div className="flex w-full flex-col gap-6">
      <ButtonLink
        href="/admin/evidencias"
        variant="secondary"
        size="small"
        leadingIcon={RiArrowLeftLine}
        className="w-fit"
      >
        Volver a evidencias
      </ButtonLink>
      {query.error ? (
        <LoadError
          message={query.error.message}
          onRetry={() => void query.refetch()}
        />
      ) : !query.data ? (
        <div
          aria-busy
          className="h-64 rounded-3xl bg-background-secondary-default"
        />
      ) : !item ? (
        <p className="rounded-3xl bg-background-secondary-default p-5 text-body-regular text-text-secondary">
          No encontramos esta evidencia. Puede que la organización haya enviado
          otra.
        </p>
      ) : (
        <EvidenceReviewItem item={item} />
      )}
    </div>
  );
}
