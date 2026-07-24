export type Role =
  | "legallens_admin"
  | "legallens_lawyer"
  | "legallens_client"
  | "legallens_guest";

export type RiskLevel = "critical" | "high" | "medium" | "low";
export type ContractStatus = "processing" | "completed" | "failed";

export interface User {
  id: string;
  email: string;
  fullName?: string;
  name?: string;
  avatarUrl?: string;
  role?: Role | string;
  roles?: string[];
  organizationId?: string;
}

export interface AuthTokens {
  accessToken: string;
}

export interface Organization {
  id: string;
  name: string;
  slug: string;
  memberCount: number;
  createdAt: string;
  role: Role;
}

export interface OrganizationMember {
  id: string;
  userId: string;
  name: string;
  email: string;
  role: Role;
  joinedAt: string;
  isOwner?: boolean;
}

export interface Contract {
  id: string;
  name?: string;
  fileName?: string;
  fileFormat?: "pdf" | "docx" | string;
  mimeType?: string;
  fileUrl?: string;
  uploadDate?: string;
  createdAt?: string;
  ownerName?: string;
  ownerEmail?: string;
  ownerId?: string;
  riskScore?: number;
  status: ContractStatus | string;
  pageCount?: number;
}

export interface Clause {
  id: string;
  contractId: string;
  text: string;
  pageNumber: number;
  riskLevel: RiskLevel;
  explanation: string;
  boundingBox?: { x: number; y: number; width: number; height: number };
}

export interface QAMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: { page: number; clauseId?: string; label: string }[];
  createdAt: string;
}

export interface CrossQueryResult {
  contractId: string;
  contractName: string;
  answer: string;
  matched: boolean;
  citations: { page: number; label: string }[];
}

export interface CompareResult {
  similarityScore: number;
  missingClauses: { title: string; description: string }[];
  matchedClauses: { title: string; similarity: number }[];
}

export interface ApiError {
  message: string;
  statusCode: number;
  error?: string;
}
