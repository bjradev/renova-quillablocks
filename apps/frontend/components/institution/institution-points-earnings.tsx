"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@/components/base/table/table";
import { formatCurrencyCop, type Campaign } from "@/lib/campaigns";
import { formatPoints, pointsFromRaisedCop } from "@/lib/institution-points";

export function InstitutionPointsEarnings({
  campaigns,
}: {
  campaigns: Campaign[];
}) {
  if (campaigns.length === 0) {
    return (
      <section className="rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <p className="text-body-regular text-text-secondary">
          Publica campañas para empezar a generar puntos con lo recaudado.
        </p>
      </section>
    );
  }

  return (
    <>
      <ul className="flex flex-col gap-3 md:hidden">
        {campaigns.map((campaign) => (
          <li
            key={campaign.id}
            className="flex flex-col gap-1 rounded-3xl border border-border-button-default bg-background-primary-default p-4"
          >
            <p className="text-body-medium text-text-primary">{campaign.title}</p>
            <p className="text-caption-1-medium text-text-secondary tabular-nums">
              {formatCurrencyCop(campaign.raisedCop)} recaudados ·{" "}
              {formatPoints(pointsFromRaisedCop(campaign.raisedCop))}
            </p>
          </li>
        ))}
      </ul>

      <section className="hidden overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default md:block">
        <Table aria-label="Puntos generados por campaña" size="sm">
          <TableHeader>
            <TableColumn id="col-campaign" isRowHeader>
              Campaña
            </TableColumn>
            <TableColumn id="col-raised">Recaudado</TableColumn>
            <TableColumn id="col-points">Puntos</TableColumn>
          </TableHeader>
          <TableBody>
            {campaigns.map((campaign) => (
              <TableRow id={campaign.id} key={campaign.id}>
                <TableCell id={`${campaign.id}-campaign`}>
                  <span className="text-body-medium text-text-primary">
                    {campaign.title}
                  </span>
                </TableCell>
                <TableCell id={`${campaign.id}-raised`}>
                  <span className="text-body-medium text-text-primary tabular-nums">
                    {formatCurrencyCop(campaign.raisedCop)}
                  </span>
                </TableCell>
                <TableCell id={`${campaign.id}-points`}>
                  <span className="text-body-medium text-text-primary tabular-nums">
                    {formatPoints(pointsFromRaisedCop(campaign.raisedCop))}
                  </span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </section>
    </>
  );
}
