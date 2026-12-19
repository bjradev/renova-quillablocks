"use client";

import Link from "next/link";
import { Chip } from "@/components/base/badges/chip";
import { ProgressBar } from "@/components/base/progress/progress";
import { InstitutionCampaignPointsChip } from "@/components/institution/institution-campaign-points-chip";
import {
  Table,
  TableBody,
  TableCell,
  TableColumn,
  TableHeader,
  TableRow,
} from "@/components/base/table/table";
import {
  CAMPAIGN_STATUS_LABEL,
  campaignStatusColor,
  formatCurrencyCop,
  getFundingPercentage,
  type Campaign,
} from "@/lib/campaigns";

export function InstitutionCampaignList({
  campaigns,
}: {
  campaigns: Campaign[];
}) {
  if (campaigns.length === 0) {
    return (
      <section className="rounded-3xl border border-border-button-default bg-background-primary-default p-5">
        <p className="text-body-regular text-text-secondary">
          Aún no hay campañas publicadas.
        </p>
      </section>
    );
  }

  return (
    <>
      <ul className="flex flex-col gap-3 md:hidden">
        {campaigns.map((campaign) => {
          const progress = getFundingPercentage(
            campaign.raisedCop,
            campaign.goalCop,
          );

          return (
            <li key={campaign.id}>
              <Link
                href={`/panel/campanas/${campaign.id}`}
                className="flex flex-col gap-3 rounded-3xl border border-border-button-default bg-background-primary-default p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <p className="text-body-medium text-text-primary">
                      {campaign.title}
                    </p>
                    <p className="text-caption-1-medium text-text-secondary">
                      {campaign.location}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1.5">
                    <Chip variant="caption" color={campaignStatusColor(campaign.status)}>
                      {CAMPAIGN_STATUS_LABEL[campaign.status]}
                    </Chip>
                    <InstitutionCampaignPointsChip raisedCop={campaign.raisedCop} />
                  </div>
                </div>
                <ProgressBar
                  value={progress}
                  maxValue={100}
                  size="sm"
                  aria-label={`${progress}% de la meta`}
                />
                <p className="text-caption-1-medium text-text-secondary tabular-nums">
                  {formatCurrencyCop(campaign.raisedCop)} de{" "}
                  {formatCurrencyCop(campaign.goalCop)} · {campaign.donorsCount}{" "}
                  donantes · {progress}%
                </p>
              </Link>
            </li>
          );
        })}
      </ul>

      <section className="hidden overflow-hidden rounded-3xl border border-border-button-default bg-background-primary-default md:block">
        <Table aria-label="Campañas de la institución" size="sm">
          <TableHeader>
            <TableColumn id="col-campaign" isRowHeader>
              Campaña
            </TableColumn>
            <TableColumn id="col-raised">Recaudado</TableColumn>
            <TableColumn id="col-donors">Donantes</TableColumn>
            <TableColumn id="col-progress">Avance</TableColumn>
            <TableColumn id="col-points">Puntos</TableColumn>
            <TableColumn id="col-status">Estado</TableColumn>
          </TableHeader>
          <TableBody>
            {campaigns.map((campaign) => {
              const progress = getFundingPercentage(
                campaign.raisedCop,
                campaign.goalCop,
              );

              return (
                <TableRow id={campaign.id} key={campaign.id}>
                  <TableCell id={`${campaign.id}-campaign`}>
                    <Link
                      href={`/panel/campanas/${campaign.id}`}
                      className="flex min-w-0 flex-col gap-0.5"
                    >
                      <span className="text-body-medium text-text-primary">
                        {campaign.title}
                      </span>
                      <span className="text-caption-1-medium text-text-secondary">
                        {campaign.location}
                      </span>
                    </Link>
                  </TableCell>
                  <TableCell id={`${campaign.id}-raised`}>
                    <span className="text-body-medium text-text-primary tabular-nums">
                      {formatCurrencyCop(campaign.raisedCop)}
                    </span>
                    <span className="block text-caption-1-medium text-text-secondary tabular-nums">
                      de {formatCurrencyCop(campaign.goalCop)}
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
                  <TableCell id={`${campaign.id}-points`}>
                    <InstitutionCampaignPointsChip raisedCop={campaign.raisedCop} />
                  </TableCell>
                  <TableCell id={`${campaign.id}-status`}>
                    <Chip
                      variant="caption"
                      color={campaignStatusColor(campaign.status)}
                    >
                      {CAMPAIGN_STATUS_LABEL[campaign.status]}
                    </Chip>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </section>
    </>
  );
}
