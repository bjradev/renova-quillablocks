"use client";

import type { ReactNode } from "react";
import { PageBones } from "@/components/loading/page-bones";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { InstitutionsHeroBento } from "@/components/institutions/institutions-hero-bento";
import { InstitutionsProcessBento } from "@/components/institutions/institutions-process-bento";
import { usePageReady } from "@/hooks/use-page-ready";

function InstitutionsPageFixture() {
  return (
    <div className="flex flex-col gap-8 sm:gap-10">
      <InstitutionsHeroBento />
      <InstitutionsProcessBento />
    </div>
  );
}

function InstitutionsPageFallback() {
  return (
    <div aria-busy className="flex flex-col gap-8">
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
        <div className="min-h-80 rounded-3xl border border-border-button-default bg-background-secondary-default lg:col-span-8" />
        <div className="min-h-80 rounded-3xl border border-border-button-default bg-background-secondary-default lg:col-span-4" />
      </div>
      <div className="h-48 rounded-3xl border border-border-button-default bg-background-secondary-default" />
      <div className="h-48 rounded-3xl border border-border-button-default bg-background-secondary-default" />
    </div>
  );
}

export function InstitutionsPageLoading({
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
          name="institutions-page"
          loading={isLoading}
          fixture={<InstitutionsPageFixture />}
          fallback={<InstitutionsPageFallback />}
        >
          <div className="flex flex-col gap-8 sm:gap-10">{children}</div>
        </PageBones>
      </main>
      <SiteFooter />
    </div>
  );
}
