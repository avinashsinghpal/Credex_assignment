export interface RecentReportEntry {
  id: string;
  publicPath: string;
  annualSavings: number;
  createdAt: string;
}

const STORAGE_KEY = "tokentrim-recent-reports-v1";

export function getRecentReports(): RecentReportEntry[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as RecentReportEntry[]) : [];
  } catch {
    return [];
  }
}

export function addRecentReport(entry: RecentReportEntry): void {
  if (typeof window === "undefined") return;
  try {
    const existing = getRecentReports().filter((r) => r.id !== entry.id);
    const next = [entry, ...existing].slice(0, 5);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }
}
