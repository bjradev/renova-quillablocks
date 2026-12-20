import { RiCopperCoinLine } from "@remixicon/react";
import { Chip } from "@/components/base/badges/chip";
import { COP_PER_POINT, formatPoints } from "@/lib/institution-points";

export function InstitutionCampaignPointsChip({
  raisedCop,
}: {
  raisedCop: number;
}) {
  return (
    <Chip variant="caption" color="soft" className="gap-1">
      <RiCopperCoinLine className="size-3.5 shrink-0" aria-hidden />
      {formatPoints(Math.floor(raisedCop / COP_PER_POINT))}
    </Chip>
  );
}
