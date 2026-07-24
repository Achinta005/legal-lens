"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, FileText, FileType2 } from "lucide-react";
import { uploadContract } from "@/lib/services/contracts";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuthStore } from "@/store/auth-store";

export function UploadZone() {
  const queryClient = useQueryClient();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [fileName, setFileName] = useState("");
  const activeOrgId = useAuthStore((s) => s.activeOrgId);

  const onDrop = useCallback(
    async (accepted: File[]) => {
      const file = accepted[0];
      if (!file || !activeOrgId) return;
      setFileName(file.name);
      setUploading(true);
      setProgress(0);
      try {
        await uploadContract(file, activeOrgId, setProgress);
        toast.success("Contract uploaded — analysis in progress");
        queryClient.invalidateQueries({ queryKey: ["contracts", activeOrgId] });
      } catch (err: any) {
        toast.error(err?.response?.data?.message || "Upload failed");
      } finally {
        setUploading(false);
      }
    },
    [queryClient, activeOrgId]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "application/pdf": [".pdf"],
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"],
    },
    maxFiles: 1,
    disabled: uploading,
  });

  return (
    <div
      {...getRootProps()}
      className={`glass-panel relative flex cursor-pointer flex-col items-center justify-center gap-3 overflow-hidden rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-all ${
        isDragActive ? "border-violet-glow bg-violet-glow/5 scale-[1.01]" : "border-white/15 hover:border-white/25 scale-100"
      }`}
    >
      <input {...getInputProps()} />

      {/* ambient glow */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,_rgba(139,92,246,0.08),_transparent_65%)]" />

      <AnimatePresence mode="wait">
        {uploading ? (
          <motion.div
            key="uploading"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="relative flex w-full max-w-xs flex-col items-center gap-3"
          >
            <FileText className="h-8 w-8 text-violet-glow" />
            <p className="truncate text-sm text-slate-200">{fileName}</p>
            <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-violet-glow to-emerald-accent"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs tabular-nums text-slate-500">{progress}%</p>
          </motion.div>
        ) : (
          <motion.div
            key="idle"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="relative flex flex-col items-center gap-3"
          >
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-glow/10">
              <UploadCloud className="h-6 w-6 text-violet-glow" />
            </div>
            <p className="text-sm font-medium text-slate-200">
              Drag & drop a contract, or click to browse
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="flex items-center gap-1 rounded-full border border-white/10 px-2 py-0.5">
                <FileType2 className="h-3 w-3" /> PDF
              </span>
              <span className="flex items-center gap-1 rounded-full border border-white/10 px-2 py-0.5">
                <FileType2 className="h-3 w-3" /> DOCX
              </span>
              <span>· up to 25MB</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}