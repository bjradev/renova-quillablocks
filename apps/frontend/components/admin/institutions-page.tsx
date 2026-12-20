"use client";

import { InstitutionsTable } from "@/components/admin/institutions-table";
import { LoadError } from "@/components/campaigns/load-error";
import { useAdminOverview, useSealApplications } from "@/hooks/use-admin";
import type { InstitutionStatus } from "@/lib/admin-api";

export function InstitutionsPage({
  initialFilter = "all",
}: {
  initialFilter?: "all" | InstitutionStatus;
}) {
  const overview = useAdminOverview();
  const seals = useSealApplications();
  const error = overview.error ?? seals.error;
  const refetch = () => Promise.all([overview.refetch(), seals.refetch()]);

  return (
    <div className="flex w-full flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-title-1-medium text-text-primary">
          Organizaciones
        </h1>
        <p className="text-body-regular text-text-secondary">
          Revisa el sello, el historial y lo que ven los donantes.
        </p>
      </div>
      {error ? (
        <LoadError message={error.message} onRetry={() => void refetch()} />
      ) : !overview.data || !seals.data ? (
        <div
          aria-busy
          className="h-64 rounded-3xl bg-background-secondary-default"
        />
      ) : (
        <InstitutionsTable
          items={overview.data.institutions}
          initialFilter={initialFilter}
        />
      )}
    </div>
  );
}
