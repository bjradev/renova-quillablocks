"use client";

import type { ReactNode } from "react";
import { PageBones } from "@/components/loading/page-bones";
import { CampaignsSection } from "@/components/home/campaigns-section";
import { HeroBento } from "@/components/home/hero-bento";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { usePageReady } from "@/hooks/use-page-ready";

const NOOP = () => {};

function HomePageFixture() {
  return (
    <div className="flex flex-col gap-8 sm:gap-10">
      <HeroBento />
      <CampaignsSection onSelectCampaign={NOOP} />
    </div>
  );
}

function HomePageFallback() {
  return (
    <div aria-busy className="flex flex-col gap-8">
      <div className="min-h-[440px] rounded-3xl border border-border-button-default bg-background-secondary-default sm:min-h-[500px]" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="h-28 rounded-3xl border border-border-button-default bg-background-secondary-default" />
        <div className="h-28 rounded-3xl border border-border-button-default bg-background-secondary-default" />
        <div className="h-28 rounded-3xl border border-border-button-default bg-background-secondary-default" />
      </div>
      <div className="h-40 rounded-3xl border border-border-button-default bg-background-secondary-default" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <div className="h-[280px] rounded-3xl border border-border-button-default bg-background-secondary-default md:col-span-2" />
        <div className="h-[280px] rounded-3xl border border-border-button-default bg-background-secondary-default" />
      </div>
    </div>
  );
}

export function HomePageLoading({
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
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-6 sm:gap-10 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <PageBones
          name="home-page"
          loading={isLoading}
          fixture={<HomePageFixture />}
          fallback={<HomePageFallback />}
        >
          <div className="flex flex-col gap-8 sm:gap-10">{children}</div>
        </PageBones>
      </main>
      <SiteFooter />
    </div>
  );
}
