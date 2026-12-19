"use client";

import { formatPoints, type PointsRedemption } from "@/lib/institution-points";

function formatRedemptionDate(value: string) {
  return new Intl.DateTimeFormat("es-CO", { dateStyle: "medium" }).format(
    new Date(value),
  );
}

export function InstitutionPointsHistory({
  redemptions,
}: {
  redemptions: PointsRedemption[];
}) {
  if (redemptions.length === 0) {
    return (
      <section className="rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <p className="text-body-regular text-text-secondary">
          Aún no has canjeado puntos en la tienda de afiliados.
        </p>
      </section>
    );
  }

  return (
    <ul className="flex flex-col gap-3">
      {redemptions.map((redemption) => (
        <li
          key={redemption.id}
          className="flex flex-col gap-1 rounded-3xl border border-border-button-default bg-background-primary-default p-4 sm:flex-row sm:items-center sm:justify-between sm:gap-3"
        >
          <div className="flex min-w-0 flex-col gap-1">
            <p className="text-body-medium text-text-primary">
              {redemption.productName}
            </p>
            <p className="text-caption-1-medium text-text-secondary">
              {redemption.partner} · {formatRedemptionDate(redemption.createdAt)}
            </p>
          </div>
          <p className="shrink-0 text-body-medium text-text-primary tabular-nums">
            {formatPoints(redemption.points)}
          </p>
        </li>
      ))}
    </ul>
  );
}
