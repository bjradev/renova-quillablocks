export type UserRole = "admin" | "institution";

export type InstitutionApprovalStatus = "approved" | "pending";

export type OnboardingStepId =
  | "account"
  | "finance"
  | "strengthening"
  | "seal"
  | "campaign";

export interface InstitutionOnboardingProgress {
  financePassed: boolean;
  strengtheningCompleted: boolean;
  sealSubmitted: boolean;
}

export interface MockInstitutionAccount {
  id: string;
  role: "institution";
  email: string;
  password: string;
  name: string;
  initials: string;
  city: string;
  status: InstitutionApprovalStatus;
  defaultProgress: InstitutionOnboardingProgress;
}

export interface InstitutionSession {
  userId: string;
  progress: InstitutionOnboardingProgress;
}

export interface OnboardingStep {
  id: OnboardingStepId;
  title: string;
  description: string;
}

const SESSION_KEY = "renova.mock.session";
export const SESSION_EVENT = "renova.mock.session";

export const MOCK_INSTITUTION_ACCOUNTS: MockInstitutionAccount[] = [
  {
    id: "inst-manglar-vivo",
    role: "institution",
    email: "aprobada@renova.org",
    password: "Renova123!",
    name: "Fundación Manglar Vivo",
    initials: "MV",
    city: "Ciénaga Grande, Magdalena",
    status: "approved",
    defaultProgress: {
      financePassed: true,
      strengtheningCompleted: true,
      sealSubmitted: true,
    },
  },
  {
    id: "inst-rio-claro",
    role: "institution",
    email: "pendiente@renova.org",
    password: "Renova123!",
    name: "Colectivo Río Claro",
    initials: "RC",
    city: "Riosucio, Chocó",
    status: "pending",
    defaultProgress: {
      financePassed: false,
      strengtheningCompleted: false,
      sealSubmitted: false,
    },
  },
];

export const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: "account",
    title: "Cuenta institucional",
    description: "Tu institución ya está registrada en Renova.",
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

export function findMockInstitution(
  email: string,
  password: string,
): MockInstitutionAccount | undefined {
  const normalizedEmail = email.trim().toLowerCase();
  return MOCK_INSTITUTION_ACCOUNTS.find(
    (account) =>
      account.email === normalizedEmail && account.password === password,
  );
}

export function getMockInstitutionById(
  userId: string,
): MockInstitutionAccount | undefined {
  return MOCK_INSTITUTION_ACCOUNTS.find((account) => account.id === userId);
}

export function writeInstitutionSession(session: InstitutionSession) {
  window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function clearInstitutionSession() {
  window.localStorage.removeItem(SESSION_KEY);
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function subscribeInstitutionSession(onStoreChange: () => void) {
  window.addEventListener("storage", onStoreChange);
  window.addEventListener(SESSION_EVENT, onStoreChange);
  return () => {
    window.removeEventListener("storage", onStoreChange);
    window.removeEventListener(SESSION_EVENT, onStoreChange);
  };
}

export function getInstitutionSessionSnapshot() {
  return window.localStorage.getItem(SESSION_KEY);
}

export function createSessionForAccount(
  account: MockInstitutionAccount,
): InstitutionSession {
  return {
    userId: account.id,
    progress: { ...account.defaultProgress },
  };
}

export function isStepComplete(
  stepId: OnboardingStepId,
  status: InstitutionApprovalStatus,
  progress: InstitutionOnboardingProgress,
): boolean {
  if (stepId === "account") return true;
  if (stepId === "finance") return progress.financePassed;
  if (stepId === "strengthening") return progress.strengtheningCompleted;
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
