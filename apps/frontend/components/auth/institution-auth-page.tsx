import { InstitutionAuthForm, type InstitutionAuthMode } from "@/components/auth/institution-auth-form";
import { SiteFooter } from "@/components/home/site-footer";
import { SiteHeader } from "@/components/home/site-header";

export interface InstitutionAuthPageProps {
  mode: InstitutionAuthMode;
}

export function InstitutionAuthPage({ mode }: InstitutionAuthPageProps) {
  return (
    <div className="flex min-h-screen flex-col bg-background-full">
      <SiteHeader />
      <main className="flex flex-1 items-center justify-center px-4 py-10 sm:px-6">
        <InstitutionAuthForm mode={mode} />
      </main>
      <SiteFooter />
    </div>
  );
}
