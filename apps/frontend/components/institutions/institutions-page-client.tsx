import { InstitutionsHeroBento } from "@/components/institutions/institutions-hero-bento";
import { InstitutionsProcessBento } from "@/components/institutions/institutions-process-bento";
import { InstitutionsPageLoading } from "@/components/loading/institutions-page-loading";

export function InstitutionsPageClient() {
  return (
    <InstitutionsPageLoading>
      <InstitutionsHeroBento />
      <InstitutionsProcessBento />
    </InstitutionsPageLoading>
  );
}
