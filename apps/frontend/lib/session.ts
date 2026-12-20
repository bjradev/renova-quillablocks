import type { PollarClient } from "@pollar/core";
import { postToApi } from "@/lib/api";
import type {
  InstitutionApprovalStatus,
  InstitutionOnboardingProgress,
} from "@/lib/onboarding-steps";

export type KycStatus = "none" | "pending" | "approved" | "rejected" | "expired";

/** Datos personales del responsable. Solo los ven la persona y el equipo de Renova. */
export interface PersonProfile {
  firstName: string;
  lastName: string;
  documentType: string;
  documentNumber: string;
  address: string;
  city: string;
  municipalityCode: string;
  departmentCode: string;
  kycStatus: KycStatus;
}

/** Sesión que devuelve el backend de Renova. */
export interface UserSession {
  id: string;
  email: string | null;
  displayName: string | null;
  wallet: {
    address: string;
    network: "testnet" | "mainnet";
    custody: "internal" | "smart" | "external";
  } | null;
  profile: PersonProfile | null;
  /** Renova exige el KYC aprobado para pedir el sello. */
  kycRequired: boolean;
  isSuperAdmin: boolean;
  permissions: string[];
  institution: {
    id: string;
    slug: string;
    name: string;
    contactEmail: string;
    avatarColor: "lime" | "blue" | "neutral" | "pink";
    memberRole: "owner" | "member";
    status:
      | "pending"
      | "in_review"
      | "changes_requested"
      | "approved"
      | "rejected"
      | "revoked";
    sealIssuedAt: string | null;
    financePassed: boolean;
    trainingCompleted: boolean;
    sealSubmitted: boolean;
    reviewNotes: string | null;
    watchedVideoIds: string[];
  } | null;
}

/** La organización tal como la usa el panel. */
export interface InstitutionAccount {
  id: string;
  role: "institution";
  email: string;
  name: string;
  initials: string;
  status: InstitutionApprovalStatus;
}

export interface RegisterInstitutionInput {
  name: string;
  contactEmail: string;
  phoneCountry: string;
  phoneNumber: string;
  instagram: string;
  website: string;
}

export function openSession(client: PollarClient) {
  return postToApi<UserSession>(client, "/auth/session");
}

export function registerInstitution(
  client: PollarClient,
  input: RegisterInstitutionInput,
) {
  return postToApi<UserSession>(client, "/institutions", input);
}

export function getInitials(name: string): string {
  const words = name.split(/\s+/).filter((word) => word.length > 2);
  const [first = name, second] =
    words.length > 2 ? words.slice(1) : words;
  return `${first.charAt(0)}${second?.charAt(0) ?? ""}`.toUpperCase();
}

export function toInstitutionAccount(
  institution: NonNullable<UserSession["institution"]>,
): InstitutionAccount {
  return {
    id: institution.id,
    role: "institution",
    email: institution.contactEmail,
    name: institution.name,
    initials: getInitials(institution.name),
    status: institution.status === "approved" ? "approved" : "pending",
  };
}

/** El responsable está listo con sus datos guardados y su identidad verificada. */
export function isResponsibleReady(user: UserSession): boolean {
  if (!user.profile) return false;
  return !user.kycRequired || user.profile.kycStatus === "approved";
}

export function toOnboardingProgress(
  user: UserSession,
  institution: NonNullable<UserSession["institution"]>,
): InstitutionOnboardingProgress {
  return {
    responsibleReady: isResponsibleReady(user),
    financePassed: institution.financePassed,
    strengtheningCompleted: institution.trainingCompleted,
    sealSubmitted: institution.sealSubmitted,
  };
}

/** A dónde entra cada cuenta. */
export function getHomePath(user: UserSession): string {
  if (user.isSuperAdmin) return "/revision";
  return user.institution ? "/panel" : "/campanas";
}
