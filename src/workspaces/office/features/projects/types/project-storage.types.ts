export interface ProjectStorageStatus {
  state: "PREPARING" | "READY" | "ATTENTION";
  readyCount: number;
  totalCount: number;
  startedAt: string | null;
  retrying: boolean;
  projectName: string;
  takingLonger: boolean;
  jobStatus?: "PENDING" | "RUNNING" | "RETRY_WAIT" | "DONE" | "BLOCKED" | null;
  attemptCount?: number;
  nextRetryAt?: string | null;
  leaseReclaimable?: boolean;
  problem?: "FOLDER_UNAVAILABLE" | "DRIVE_AUTH" | "DRIVE_ACCESS" | "DRIVE_TEMPORARY" | "STORAGE_CHECK_REQUIRED" | null;
  progressed?: boolean;
}
