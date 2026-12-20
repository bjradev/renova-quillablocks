"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { LoadError } from "@/components/campaigns/load-error";
import { useSealApplications } from "@/hooks/use-admin";

/** Las URLs viejas de sellos abren la organización de esa solicitud. */
export function SealDetail({ id }: { id: string }) {
  const router = useRouter();
  const query = useSealApplications();
  const item = query.data?.find((entry) => entry.id === id);

  useEffect(() => {
    if (!item) return;
    router.replace(`/admin/organizaciones/${item.institutionId}`);
  }, [item, router]);

  if (query.error) {
    return (
      <LoadError
        message={query.error.message}
        onRetry={() => void query.refetch()}
      />
    );
  }

  if (query.data && !item) {
    return (
      <p className="rounded-3xl bg-background-secondary-default p-5 text-body-regular text-text-secondary">
        No encontramos esta solicitud.
      </p>
    );
  }

  return (
    <div
      aria-busy
      className="h-64 rounded-3xl bg-background-secondary-default"
    />
  );
}
