"use client";

import { Chip } from "@/components/base/badges/chip";
import { ProgressBar } from "@/components/base/progress/progress";
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@/components/base/table/table";
import { InstitutionSeal } from "@/components/institution/institution-seal";
import {
  formatCurrencyUsd,
  getFundingPercentage,
} from "@/lib/campaigns";
import type { InstitutionCampaign } from "@/lib/institution-campaigns";

export function InstitutionCampaignList({
  campaigns,
  institutionName,
  verified,
}: {
  campaigns: InstitutionCampaign[];
  institutionName: string;
  verified: boolean;
}) {
  if (campaigns.length === 0) {
    return (
      <section className="rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <p className="text-body-regular text-text-secondary">
          Aún no hay campañas. Se publican cuando la institución tiene el Sello
          Renova.
        </p>
      </section>
    );
  }

  return (
    <section className="overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default">
      <Table aria-label="Campañas de la institución" size="sm">
        <TableHeader>
          <TableColumn id="col-campaign" isRowHeader>
            Campaña
          </TableColumn>
          <TableColumn id="col-raised">Recaudado</TableColumn>
          <TableColumn id="col-donors">Donantes</TableColumn>
          <TableColumn id="col-progress">Avance</TableColumn>
          <TableColumn id="col-status">Estado</TableColumn>
        </TableHeader>
        <TableBody>
          {campaigns.map((campaign) => {
            const progress = getFundingPercentage(
              campaign.raisedUsd,
              campaign.goalUsd,
            );

            return (
              <TableRow id={campaign.id} key={campaign.id}>
                <TableCell id={`${campaign.id}-campaign`}>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-body-medium text-text-primary">
                      {campaign.title}
                    </span>
                    <span className="inline-flex min-w-0 items-center gap-1 text-caption-1-medium text-text-secondary">
                      <span className="truncate">{institutionName}</span>
                      {verified ? <InstitutionSeal className="size-3.5" /> : null}
                      <span className="truncate">· {campaign.location}</span>
                    </span>
                  </div>
                </TableCell>
                <TableCell id={`${campaign.id}-raised`}>
                  <span className="text-body-medium text-text-primary tabular-nums">
                    {formatCurrencyUsd(campaign.raisedUsd)}
                  </span>
                  <span className="block text-caption-1-medium text-text-secondary tabular-nums">
                    de {formatCurrencyUsd(campaign.goalUsd)}
                  </span>
                </TableCell>
                <TableCell id={`${campaign.id}-donors`}>
                  <span className="text-body-medium text-text-primary tabular-nums">
                    {campaign.donorsCount}
                  </span>
                </TableCell>
                <TableCell id={`${campaign.id}-progress`}>
                  <div className="flex min-w-28 flex-col gap-1">
                    <ProgressBar
                      value={progress}
                      maxValue={100}
                      size="sm"
                      aria-label={`${progress}% de la meta`}
                    />
                    <span className="text-caption-1-medium text-text-secondary tabular-nums">
                      {progress}% · {campaign.daysLeft} días
                    </span>
                  </div>
                </TableCell>
                <TableCell id={`${campaign.id}-status`}>
                  <Chip variant="caption" color="lime">
                    Activa
                  </Chip>
                </TableCell>
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </section>
  );
}
