import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date?: string | Date) {
  if (!date) return "Recently";
  const parsed = new Date(date);
  if (isNaN(parsed.getTime())) return "Recently";
  return parsed.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

export function riskColor(level: string) {
  switch (level) {
    case "critical":
      return "#EF4444";
    case "high":
      return "#F97316";
    case "medium":
      return "#F59E0B";
    case "low":
      return "#22C55E";
    default:
      return "#94A3B8";
  }
}

export function getCanonicalRisk(c: any): "critical" | "high" | "medium" | "low" {
  if (!c) return "low";
  const raw = c.risk_label ?? c.riskLabel ?? c.risk_level ?? c.riskLevel ?? "low";
  const norm = String(raw).trim().toLowerCase();
  if (norm === "critical" || norm === "high" || norm === "medium" || norm === "low") {
    return norm;
  }
  return "low";
}
