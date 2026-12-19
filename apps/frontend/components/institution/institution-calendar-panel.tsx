"use client";

import Link from "next/link";
import { useState } from "react";
import {
  getLocalTimeZone,
  parseDate,
  today,
  type CalendarDate,
} from "@internationalized/date";
import type { DateValue } from "react-aria-components";
import { Chip } from "@/components/base/badges/chip";
import { DateCalendar } from "@/components/base/date-picker/date-calendar";
import { DirectionProvider } from "@/components/foundations/direction/direction";
import { useInstitutionSession } from "@/components/institution/institution-session-provider";
import { useInstitutionCampaigns } from "@/hooks/use-campaign-store";
import {
  CAMPAIGN_STATUS_LABEL,
  campaignStatusColor,
  type Campaign,
} from "@/lib/campaigns";

function toCalendarDate(value: DateValue): CalendarDate {
  return parseDate(
    `${value.year}-${String(value.month).padStart(2, "0")}-${String(value.day).padStart(2, "0")}`,
  );
}

function campaignStart(campaign: Campaign) {
  return parseDate(campaign.createdAt);
}

function campaignEnd(campaign: Campaign, now: CalendarDate) {
  return now.add({ days: Math.max(campaign.daysLeft, 0) });
}

function isCampaignOnDate(
  campaign: Campaign,
  date: CalendarDate,
  now: CalendarDate,
) {
  return (
    date.compare(campaignStart(campaign)) >= 0 &&
    date.compare(campaignEnd(campaign, now)) <= 0
  );
}

function formatSelectedDate(date: CalendarDate) {
  const label = new Intl.DateTimeFormat("es-CO", {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date.toDate(getLocalTimeZone()));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function InstitutionCalendarPanel() {
  const { account } = useInstitutionSession();
  const institutionCampaigns = useInstitutionCampaigns(account?.id ?? "");
  const now = today(getLocalTimeZone());
  const [selected, setSelected] = useState(now);

  const campaigns = account?.status === "approved" ? institutionCampaigns : [];
  const dayCampaigns = campaigns.filter((campaign) =>
    isCampaignOnDate(campaign, selected, now),
  );

  if (!account) return null;

  return (
    <DirectionProvider locale="es">
      <div className="flex h-full min-h-0 flex-col gap-4 overflow-hidden p-4">
        <div className="flex flex-col gap-1">
          <h2 className="text-title-2-medium text-text-primary">Calendario</h2>
          <p className="text-body-regular text-text-secondary">
            Proyectos planteados de tu institución.
          </p>
        </div>

        <DateCalendar
          aria-label="Calendario de proyectos"
          value={selected}
          onChange={(value) => {
            if (value) setSelected(toCalendarDate(value));
          }}
          fullWidth
        />

        <section className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto">
          <h3 className="text-headline-medium text-text-primary">
            {formatSelectedDate(selected)}
          </h3>

          {account.status !== "approved" ? (
            <p className="text-body-regular text-text-secondary">
              Cuando Renova apruebe tu institución, aquí verás el calendario de
              tus proyectos.
            </p>
          ) : dayCampaigns.length === 0 ? (
            <p className="text-body-regular text-text-secondary">
              No hay proyectos este día.
            </p>
          ) : (
            <ul className="flex flex-col gap-2">
              {dayCampaigns.map((campaign) => {
                const start = campaignStart(campaign);
                const end = campaignEnd(campaign, now);
                const isStart = selected.compare(start) === 0;
                const isEnd = selected.compare(end) === 0;

                return (
                  <li key={campaign.id}>
                    <Link
                      href={`/panel/campanas/${campaign.id}`}
                      className="flex flex-col gap-2 rounded-2xl border border-border-button-default bg-background-primary-default p-3 outline-none transition-colors duration-150 hover:border-border-button-hover focus-visible:ring-2 focus-visible:ring-border-focus-ring"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="min-w-0 text-body-medium text-text-primary">
                          {campaign.title}
                        </p>
                        <Chip
                          variant="caption"
                          color={campaignStatusColor(campaign.status)}
                        >
                          {CAMPAIGN_STATUS_LABEL[campaign.status]}
                        </Chip>
                      </div>
                      <p className="text-caption-1-medium text-text-secondary">
                        {campaign.location}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {isStart ? (
                          <Chip variant="caption" color="blue">
                            Inicio
                          </Chip>
                        ) : null}
                        {isEnd ? (
                          <Chip variant="caption" color="yellow">
                            Cierre
                          </Chip>
                        ) : null}
                        <Chip variant="caption" color="soft">
                          {campaign.daysLeft} días
                        </Chip>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </DirectionProvider>
  );
}
