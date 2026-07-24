"use client";

import { useState } from "react";
import { FileDown, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { exportRedline, exportSummary } from "@/lib/services/contracts";
import { toast } from "sonner";

import { RoleGate } from "@/components/auth/role-gate";

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function ExportToolbar({ contractId, contractName }: { contractId: string; contractName: string }) {
  const [loadingRedline, setLoadingRedline] = useState(false);
  const [loadingSummary, setLoadingSummary] = useState(false);
  const base = contractName.replace(/\.[^/.]+$/, "");

  async function handleRedline() {
    setLoadingRedline(true);
    try {
      const blob = await exportRedline(contractId);
      download(blob, `${base}-redline.docx`);
    } catch {
      toast.error("Could not export redline");
    } finally {
      setLoadingRedline(false);
    }
  }

  async function handleSummary() {
    setLoadingSummary(true);
    try {
      const blob = await exportSummary(contractId);
      download(blob, `${base}-summary.pdf`);
    } catch {
      toast.error("Could not export summary");
    } finally {
      setLoadingSummary(false);
    }
  }

  return (
    <RoleGate allow={["admin", "lawyer", "client"]}>
      <div className="flex gap-2">
        <Button variant="secondary" size="sm" loading={loadingRedline} onClick={handleRedline}>
          <FileText className="h-4 w-4" /> Redline .docx
        </Button>
        <Button variant="secondary" size="sm" loading={loadingSummary} onClick={handleSummary}>
          <FileDown className="h-4 w-4" /> Summary PDF
        </Button>
      </div>
    </RoleGate>
  );
}
