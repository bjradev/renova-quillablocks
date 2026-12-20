"use client";

import { RenovaDonations } from "@/components/campaigns/renova-donations";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";

export function RenovaDonationsPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background-full">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:py-10">
        <div className="flex flex-col gap-1">
          <h1 className="text-title-1-medium text-text-primary">
            Aportes de Renova
          </h1>
          <p className="text-body-regular text-text-secondary">
            Renova también dona. Su dinero sigue las mismas reglas: queda
            protegido hasta que se cumpla cada entregable.
          </p>
        </div>
        <RenovaDonations />
      </main>
      <SiteFooter />
    </div>
  );
}
