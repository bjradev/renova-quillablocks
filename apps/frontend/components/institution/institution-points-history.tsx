"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@/components/base/table/table";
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
    <>
      <ul className="flex flex-col gap-3 md:hidden">
        {redemptions.map((redemption) => (
          <li
            key={redemption.id}
            className="flex flex-col gap-1 rounded-3xl border border-border-button-default bg-background-primary-default p-4"
          >
            <p className="text-body-medium text-text-primary">
              {redemption.productName}
            </p>
            <p className="text-caption-1-medium text-text-secondary">
              {redemption.partner} · {formatRedemptionDate(redemption.createdAt)}
            </p>
            <p className="text-caption-1-medium text-text-secondary tabular-nums">
              {formatPoints(redemption.points)}
            </p>
          </li>
        ))}
      </ul>

      <section className="hidden overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default md:block">
        <Table aria-label="Canjes de puntos" size="sm">
          <TableHeader>
            <TableColumn id="col-product" isRowHeader>
              Producto
            </TableColumn>
            <TableColumn id="col-partner">Afiliado</TableColumn>
            <TableColumn id="col-date">Fecha</TableColumn>
            <TableColumn id="col-points">Puntos</TableColumn>
          </TableHeader>
          <TableBody>
            {redemptions.map((redemption) => (
              <TableRow id={redemption.id} key={redemption.id}>
                <TableCell id={`${redemption.id}-product`}>
                  <span className="text-body-medium text-text-primary">
                    {redemption.productName}
                  </span>
                </TableCell>
                <TableCell id={`${redemption.id}-partner`}>
                  <span className="text-body-regular text-text-secondary">
                    {redemption.partner}
                  </span>
                </TableCell>
                <TableCell id={`${redemption.id}-date`}>
                  <span className="text-body-regular text-text-secondary">
                    {formatRedemptionDate(redemption.createdAt)}
                  </span>
                </TableCell>
                <TableCell id={`${redemption.id}-points`}>
                  <span className="text-body-medium text-text-primary tabular-nums">
                    {formatPoints(redemption.points)}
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
