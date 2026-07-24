import apiClient from "@/lib/api-client";
import type {
  Clause,
  CompareResult,
  Contract,
  CrossQueryResult,
  QAMessage,
} from "@/types";

export async function uploadContract(
  file: File,
  orgId: string,
  onProgress?: (pct: number) => void,
) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("org_id", orgId);
  const { data } = await apiClient.post<Contract>(
    "/legallens/analyze",
    formData,
    {
      headers: { "Content-Type": "multipart/form-data" },
      onUploadProgress: (evt) => {
        if (onProgress && evt.total) {
          onProgress(Math.round((evt.loaded / evt.total) * 100));
        }
      },
    },
  );
  return data;
}

export async function getContracts(orgId?: string) {
  const { data } = await apiClient.get<Contract[]>("/legallens/contracts", {
    params: orgId ? { org_id: orgId } : undefined,
  });
  return data;
}

export async function getContract(id: string) {
  const { data } = await apiClient.get<Contract>(`/legallens/contracts/${id}`);
  return data;
}

export async function deleteContract(id: string) {
  await apiClient.delete(`/legallens/contracts/${id}`);
}

interface RawClause {
  id: string;
  contract_id: string;
  text: string;
  start_char: number;
  end_char: number;
  page_no: number;
  risk_label: "low" | "medium" | "high" | "critical";
  risk_score: number;
  confidence: number;
  explanation: string | null;
  created_at: string;
  bounding_box?: { x: number; y: number; width: number; height: number } | null;
}

interface ClausesResponse {
  contract_id: string;
  total_clauses: number;
  clauses: RawClause[];
  page: number;
  page_size: number;
}

import { getCanonicalRisk } from "@/lib/utils";

function normalizeClause(c: any): Clause {
  const lvl = getCanonicalRisk(c);

  return {
    id: c.id,
    contractId: c.contract_id || c.contractId,
    text: c.text,
    startChar: c.start_char ?? c.startChar ?? 0,
    endChar: c.end_char ?? c.endChar ?? 0,
    pageNumber: c.page_no ?? c.pageNumber ?? 1,
    riskLevel: lvl as any,
    risk_level: lvl as any,
    riskLabel: lvl as any,
    risk_label: lvl as any,
    riskScore: c.risk_score ?? c.riskScore ?? 0,
    confidence: c.confidence ?? 0,
    explanation: c.explanation || null,
    createdAt: c.created_at || c.createdAt,
    boundingBox: c.bounding_box || c.boundingBox || null,
  } as Clause;
}

export async function getClauses(contractId: string) {
  let page = 1;
  const pageSize = 100;
  let all: RawClause[] = [];

  while (true) {
    const { data } = await apiClient.get<ClausesResponse>("/legallens/clauses", {
      params: { contract_id: contractId, page, page_size: pageSize },
    });

    const pageClauses = Array.isArray(data?.clauses) ? data.clauses : [];
    all = all.concat(pageClauses);

    const total = data?.total_clauses ?? all.length;
    if (all.length >= total || pageClauses.length === 0) break;
    page++;
  }

  return all.map((c: any) => {
    const raw = c.risk_label ?? c.riskLabel ?? c.risk_level ?? c.riskLevel ?? "low";
    const label = String(raw).toLowerCase().trim();
    return {
      ...c,
      id: c.id,
      contractId: c.contract_id || c.contractId,
      text: c.text,
      pageNumber: c.page_no || c.pageNumber || 1,
      riskLevel: label as any,
      risk_level: label as any,
      riskLabel: label as any,
      risk_label: label as any,
      riskScore: c.risk_score ?? c.riskScore ?? 0,
      confidence: c.confidence ?? 0,
      explanation: c.explanation || null,
    } as Clause;
  });
}

export async function askQuestion(contractId: string, question: string): Promise<QAMessage> {
  const { data } = await apiClient.post<any>("/legallens/qa", {
    contract_id: contractId,
    question,
  });

  const rawCitations = Array.isArray(data?.citations) ? data.citations : [];
  const citations = rawCitations.map((c: any) => ({
    page: c.page_no || c.page || 1,
    label: `Page ${c.page_no || c.page || 1}`,
  }));

  return {
    id: typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : String(Date.now()),
    role: "assistant",
    content: data?.answer || "No answer returned.",
    citations,
    createdAt: new Date().toISOString(),
  };
}


export async function runCrossQuery(contractIds: string[], question: string): Promise<CrossQueryResult[]> {
  const { data } = await apiClient.post<any>("/legallens/cross-query", {
    contract_ids: contractIds,
    question,
  });

  const rawCitations = Array.isArray(data?.citations) ? data.citations : [];
  const citationsByContract: Record<string, { page: number; label: string }[]> = {};

  rawCitations.forEach((c: any) => {
    const cid = c.contract_id || contractIds[0];
    if (!citationsByContract[cid]) citationsByContract[cid] = [];
    citationsByContract[cid].push({
      page: c.page_no || c.page || 1,
      label: `Page ${c.page_no || c.page || 1}`,
    });
  });

  return contractIds.map((cid, idx) => ({
    contractId: cid,
    contractName: `Contract ${idx + 1}`,
    answer: data?.answer || "No relevant clauses found.",
    matched: Boolean(data?.found_relevant_clauses && (citationsByContract[cid]?.length || idx === 0)),
    citations: citationsByContract[cid] || [],
  }));
}

export async function exportRedline(contractId: string) {
  const { data } = await apiClient.post(
    "/legallens/export/redline",
    { contract_id: contractId },
    { responseType: "blob" },
  );
  return data as Blob;
}

export async function exportSummary(contractId: string) {
  const { data } = await apiClient.post(
    "/legallens/export/summary",
    { contract_id: contractId },
    { responseType: "blob" },
  );
  return data as Blob;
}