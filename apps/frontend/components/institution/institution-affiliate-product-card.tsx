"use client";

import type { ComponentType } from "react";
import {
  RiBookOpenLine,
  RiCameraLine,
  RiCompass3Line,
  RiFileList3Line,
  RiLeafLine,
  RiMegaphoneLine,
  RiStore2Line,
} from "@remixicon/react";
import { Button } from "@/components/base/buttons/button";
import {
  formatPoints,
  type AffiliateProduct,
} from "@/lib/institution-points";

type IconComponent = ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true" | "false";
}>;

const PRODUCT_ICON: Record<string, IconComponent> = {
  "informe-trazabilidad": RiFileList3Line,
  "kit-monitoreo": RiCompass3Line,
  "mentoria-marketing": RiMegaphoneLine,
  "taller-formulacion": RiBookOpenLine,
  "pack-plantulas": RiLeafLine,
  "camaras-trampa": RiCameraLine,
};

export function InstitutionAffiliateProductCard({
  product,
  balance,
  onRedeem,
}: {
  product: AffiliateProduct;
  balance: number;
  onRedeem: (product: AffiliateProduct) => void;
}) {
  const canRedeem = balance >= product.pointsCost;
  const missing = product.pointsCost - balance;
  const Icon = PRODUCT_ICON[product.id] ?? RiStore2Line;

  return (
    <li className="flex flex-col gap-3 border-b border-separator-border p-4 last:border-b-0 sm:flex-row sm:items-center sm:gap-4">
      <div className="flex min-w-0 flex-1 items-start gap-3">
        <span className="flex items-center rounded-md bg-stat-card-icon-background p-1.5">
          <Icon
            className="size-5 shrink-0 text-foreground-icon-primary"
            aria-hidden
          />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="text-body-medium text-text-primary">{product.name}</h3>
          <p className="text-caption-1-medium text-text-secondary">
            {product.partner}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <p className="text-body-medium text-text-primary tabular-nums">
          {formatPoints(product.pointsCost)}
        </p>
        <Button
          size="small"
          variant={canRedeem ? "primary" : "secondary"}
          disabled={!canRedeem}
          onClick={() => onRedeem(product)}
        >
          {canRedeem ? "Canjear" : `Faltan ${formatPoints(missing)}`}
        </Button>
      </div>
    </li>
  );
}
