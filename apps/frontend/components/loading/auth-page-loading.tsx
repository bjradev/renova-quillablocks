"use client";

import type { ReactNode } from "react";
import { InstitutionAuthForm, type InstitutionAuthMode } from "@/components/auth/institution-auth-form";
import { PageBones } from "@/components/loading/page-bones";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { usePageReady } from "@/hooks/use-page-ready";

function AuthPageFallback() {
  return (
    <div
      aria-busy
      className="flex w-full max-w-md flex-col gap-4 rounded-3xl border border-border-button-default bg-background-primary-default p-6 sm:p-8"
    >
      <div className="h-8 w-2/3 rounded-xl bg-background-secondary-default" />
      <div className="h-16 rounded-xl bg-background-secondary-default" />
      <div className="h-12 rounded-xl bg-background-secondary-default" />
      <div className="h-12 rounded-xl bg-background-secondary-default" />
      <div className="h-11 rounded-xl bg-background-secondary-default" />
    </div>
  );
}

export function AuthPageLoading({
  mode,
  loading,
  children,
}: {
  mode: InstitutionAuthMode;
  loading?: boolean;
  children?: ReactNode;
}) {
  const pageReady = usePageReady();
  const isLoading = loading ?? !pageReady;
  const name = mode === "register" ? "register-page" : "login-page";

  return (
    <div className="flex min-h-screen flex-col bg-background-full">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <PageBones
          name={name}
          loading={isLoading}
          fixture={<InstitutionAuthForm mode={mode} />}
          fallback={<AuthPageFallback />}
        >
          {children}
        </PageBones>
      </main>
      <SiteFooter />
    </div>
  );
}
