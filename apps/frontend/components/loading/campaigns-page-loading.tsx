"use client";

import type { ReactNode } from "react";
import { PageBones } from "@/components/loading/page-bones";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { usePageReady } from "@/hooks/use-page-ready";

function CampaignsPageFallback() {
  return (
    <div aria-busy className="flex flex-col gap-5">
      <div className="h-16 rounded-3xl bg-background-secondary-default" />
      <div className="h-36 rounded-3xl bg-background-secondary-default" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="h-[280px] rounded-3xl bg-background-secondary-default" />
        <div className="h-[280px] rounded-3xl bg-background-secondary-default" />
        <div className="h-[280px] rounded-3xl bg-background-secondary-default" />
      </div>
    </div>
  );
}

export function CampaignsPageLoading({
  loading,
  children,
}: {
  loading?: boolean;
  children?: ReactNode;
}) {
  const pageReady = usePageReady();
  const isLoading = loading ?? !pageReady;

  return (
    <div className="flex min-h-screen flex-col bg-background-full">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-6 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <PageBones
          name="campaigns-page"
          loading={isLoading}
          fixture={<CampaignsPageFallback />}
          fallback={<CampaignsPageFallback />}
        >
          {children}
        </PageBones>
      </main>
      <SiteFooter />
    </div>
  );
}
