export type InstitutionApprovalStatus = "approved" | "pending";

export type OnboardingStepId =
  "account" | "finance" | "strengthening" | "responsible" | "seal" | "campaign";

export interface InstitutionOnboardingProgress {
  financePassed: boolean;
  strengtheningCompleted: boolean;
  responsibleReady: boolean;
  sealSubmitted: boolean;
}

export interface OnboardingStep {
  id: OnboardingStepId;
  title: string;
  description: string;
}

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: "account",
    title: "Cuenta organizacional",
    description: "Tu organización ya está registrada en Renova.",
  },
  {
    id: "finance",
    title: "Finanzas y gestión de fondos",
    description:
      "Demuestra que el equipo sabe administrar donaciones, separar fondos y rendir cuentas.",
  },
  {
    id: "strengthening",
    title: "Fortalecimiento",
    description:
      "Completa los módulos de marketing digital, formulación de proyectos y contabilidad.",
  },
  {
    id: "responsible",
    title: "Responsable e identidad",
    description:
      "Cuéntanos quién responde por la organización y verifica su identidad.",
  },
  {
    id: "seal",
    title: "Sello Renova",
    description:
      "El equipo de Renova revisa documentación, trayectoria y trazabilidad de fondos.",
  },
  {
    id: "campaign",
    title: "Primera campaña",
    description:
      "Con la aprobación activa puedes contar el proyecto, explicar el dinero y enviarlo a revisión.",
  },
];

export function isStepComplete(
  stepId: OnboardingStepId,
  status: InstitutionApprovalStatus,
  progress: InstitutionOnboardingProgress,
): boolean {
  if (stepId === "account") return true;
  if (stepId === "finance") return progress.financePassed;
  if (stepId === "strengthening") return progress.strengtheningCompleted;
  if (stepId === "responsible") return progress.responsibleReady;
  if (stepId === "seal") return status === "approved";
  return status === "approved";
}

export function getCurrentOnboardingStep(
  status: InstitutionApprovalStatus,
  progress: InstitutionOnboardingProgress,
): OnboardingStepId | null {
  const current = ONBOARDING_STEPS.find(
    (step) => !isStepComplete(step.id, status, progress),
  );
  return current?.id ?? null;
}

export function getOnboardingPercent(
  status: InstitutionApprovalStatus,
  progress: InstitutionOnboardingProgress,
): number {
  const completed = ONBOARDING_STEPS.filter((step) =>
    isStepComplete(step.id, status, progress),
  ).length;
  return Math.round((completed / ONBOARDING_STEPS.length) * 100);
}
