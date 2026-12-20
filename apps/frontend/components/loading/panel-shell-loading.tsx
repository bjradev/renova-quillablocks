"use client";

import { DashboardSidebar } from "@/components/application/dashboard/dashboard-sidebar";
import { RenovaLogo } from "@/components/brand/renova-logo";
import { PageBones } from "@/components/loading/page-bones";
import { INSTITUTION_NAV_ITEMS } from "@/components/institution/institution-nav";

function PanelShellFixture() {
  return (
    <div className="flex min-h-screen bg-background-full">
      <div className="sticky top-0 hidden h-screen p-3 lg:block">
        <DashboardSidebar
          brand={<RenovaLogo variant="full" size="sm" />}
          items={INSTITUTION_NAV_ITEMS}
          selected="inicio"
          supportHref="/panel"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center gap-3 border-b border-separator-border px-4 py-3 lg:hidden">
          <div className="size-8 rounded-lg bg-background-secondary-default" />
          <div className="h-5 min-w-0 flex-1 rounded-md bg-background-secondary-default" />
          <div className="h-8 w-24 rounded-lg bg-background-secondary-default" />
        </header>
        <main className="flex min-w-0 flex-1 flex-col gap-6 p-4 sm:p-6">
          <div className="min-h-52 rounded-3xl bg-background-secondary-default sm:min-h-60" />
          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            <div className="h-28 rounded-3xl border border-border-button-default bg-background-primary-default" />
            <div className="h-28 rounded-3xl border border-border-button-default bg-background-primary-default" />
            <div className="h-28 rounded-3xl border border-border-button-default bg-background-primary-default" />
            <div className="h-28 rounded-3xl border border-border-button-default bg-background-primary-default" />
          </div>
          <div className="h-56 rounded-3xl border border-border-button-default bg-background-primary-default" />
        </main>
      </div>
      <aside className="sticky top-0 hidden h-screen w-[360px] shrink-0 p-3 lg:block">
        <div className="flex h-full flex-col gap-4 rounded-3xl border border-border-button-white bg-background-secondary-default p-[5px] shadow-sidebar">
          <div className="h-9 rounded-[18px] bg-background-tertiary-default" />
          <div className="mx-auto mt-3 h-10 w-40 rounded-lg bg-background-primary-default" />
          <div className="mx-auto h-7 w-36 rounded-full bg-background-primary-default" />
          <div className="mx-3 h-20 rounded-2xl border border-border-button-default bg-background-primary-default" />
          <div className="mx-3 h-16 rounded-2xl bg-background-primary-default" />
          <div className="mx-3 h-16 rounded-2xl bg-background-primary-default" />
        </div>
      </aside>
    </div>
  );
}

function PanelShellFallback() {
  return (
    <div aria-busy className="flex min-h-screen bg-background-full">
      <div className="hidden w-64 p-3 lg:block">
        <div className="h-full rounded-3xl bg-background-secondary-default" />
      </div>
      <div className="flex flex-1 flex-col gap-4 p-4 sm:p-6">
        <div className="min-h-52 rounded-3xl bg-background-secondary-default" />
        <div className="h-28 rounded-3xl bg-background-secondary-default" />
        <div className="h-56 rounded-3xl bg-background-secondary-default" />
      </div>
    </div>
  );
}

export function PanelShellLoading() {
  return (
    <PageBones
      name="panel-shell"
      loading
      fixture={<PanelShellFixture />}
      fallback={<PanelShellFallback />}
    />
  );
}
