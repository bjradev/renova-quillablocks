import { InstitutionAuthForm, type InstitutionAuthMode } from "@/components/auth/institution-auth-form";
import { AuthPageLoading } from "@/components/loading/auth-page-loading";

export interface InstitutionAuthPageProps {
  mode: InstitutionAuthMode;
}

export function InstitutionAuthPage({ mode }: InstitutionAuthPageProps) {
  return (
    <AuthPageLoading mode={mode}>
      <InstitutionAuthForm mode={mode} />
    </AuthPageLoading>
  );
}
