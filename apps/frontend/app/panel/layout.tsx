import { InstitutionShell } from "@/components/institution/institution-shell";

export default function InstitutionPanelLayout({
  children,
}: LayoutProps<"/panel">) {
  return <InstitutionShell>{children}</InstitutionShell>;
}
