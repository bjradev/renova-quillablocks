import type { PollarClient } from "@pollar/core";
import { postToApi } from "@/lib/api";
import type {
  InstitutionApprovalStatus,
  InstitutionOnboardingProgress,
} from "@/lib/mock-session";

/** Respuesta de `POST /auth/session` y `POST /institutions`. */
export interface UserSession {
  id: string;
  email: string | null;
  displayName: string | null;
  wallet: {
    address: string;
    network: "testnet" | "mainnet";
    custody: "internal" | "smart" | "external";
  } | null;
  isSuperAdmin: boolean;
  permissions: string[];
  institution: {
    id: string;
    slug: string;
    name: string;
    contactEmail: string;
    locality: string | null;
    department: string | null;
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
  } | null;
}

/** La organización tal como la usa el panel. */
export interface InstitutionAccount {
  id: string;
  role: "institution";
  email: string;
  name: string;
  initials: string;
  city: string;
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
    city: [institution.locality, institution.department]
      .filter(Boolean)
      .join(", "),
    status: institution.status === "approved" ? "approved" : "pending",
  };
}

export function toOnboardingProgress(
  institution: NonNullable<UserSession["institution"]>,
): InstitutionOnboardingProgress {
  return {
    financePassed: institution.financePassed,
    strengtheningCompleted: institution.trainingCompleted,
    sealSubmitted: institution.sealSubmitted,
  };
}

/** A dónde entra cada cuenta. El panel de Renova todavía no existe. */
export function getHomePath(user: UserSession): string {
  return user.institution ? "/panel" : "/campanas";
}
