"use client";

import type { ReactNode } from "react";
import { PageBones } from "@/components/loading/page-bones";

function PanelSealSkeleton() {
  return (
    <div aria-busy className="flex w-full flex-col gap-7">
      <div className="h-14 rounded-2xl bg-background-secondary-default" />
      <div className="h-80 rounded-2xl bg-background-secondary-default" />
      <div className="h-28 rounded-2xl bg-background-secondary-default" />
      <div className="h-28 rounded-2xl bg-background-secondary-default" />
    </div>
  );
}

export function PanelSealLoading({
  loading,
  children,
}: {
  loading: boolean;
  children?: ReactNode;
}) {
  return (
    <PageBones
      name="panel-seal"
      loading={loading}
      fixture={<PanelSealSkeleton />}
      fallback={<PanelSealSkeleton />}
    >
      {children}
    </PageBones>
  );
}
