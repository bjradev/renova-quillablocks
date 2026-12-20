"use client";

import { RiArrowLeftLine } from "@remixicon/react";
import { ButtonLink } from "@/components/base/buttons/button";
import { LoadError } from "@/components/campaigns/load-error";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";
import { InstitutionProfile } from "@/components/institutions/institution-profile";
import { useInstitutionProfile } from "@/hooks/use-institution-profile";
import { ApiError } from "@/lib/api";

export function InstitutionProfilePage({ slug }: { slug: string }) {
  const { data, error, refetch } = useInstitutionProfile(slug);
  const missing = error instanceof ApiError && error.status === 404;

  return (
    <div className="flex min-h-screen flex-col bg-background-full">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-6 sm:px-6 sm:py-8 lg:py-10">
        <ButtonLink
          href="/campanas"
          variant="secondary"
          size="small"
          leadingIcon={RiArrowLeftLine}
          className="w-fit"
        >
          Explorar campañas
        </ButtonLink>
        {missing ? (
          <p className="rounded-3xl bg-background-secondary-default p-5 text-body-regular text-text-secondary">
            No encontramos esa organización.
          </p>
        ) : error ? (
          <LoadError message={error.message} onRetry={() => void refetch()} />
        ) : !data ? (
          <div aria-busy className="flex flex-col gap-6">
            <div className="h-20 rounded-3xl bg-background-secondary-default" />
            <div className="h-32 rounded-3xl bg-background-secondary-default" />
            <div className="h-64 rounded-3xl bg-background-secondary-default" />
          </div>
        ) : (
          <InstitutionProfile profile={data} />
        )}
      </main>
      <SiteFooter />
    </div>
  );
}
