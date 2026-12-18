export interface ProjectStorageStatus {
  state: "PREPARING" | "READY" | "ATTENTION";
  readyCount: number;
  totalCount: number;
  startedAt: string | null;
  retrying: boolean;
  projectName: string;
  takingLonger: boolean;
}
