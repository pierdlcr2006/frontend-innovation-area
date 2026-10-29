// Entidades del módulo de reportes e indicadores.

export type ReportType = 'APPLICATIONS' | 'PARTICIPATION' | 'CALLS' | 'AI_AGENT';

export type ReportFilter = {
  from?: string | null;
  to?: string | null;
  campusCode?: string | null;
  status?: string | null;
};

export type ReportBucket = {
  label: string;
  count: number;
};

export type Report = {
  type: ReportType | string;
  title: string;
  metric: string;
  total: number;
  buckets: ReportBucket[];
  filters: ReportFilter;
};

export type ReportChart = {
  type: ReportType | string;
  labels: string[];
  values: number[];
  metric: string;
  filters: ReportFilter;
};

export type ReportSchedule = {
  id: string;
  type: ReportType | string;
  format: string;
  cron: string;
  timeZone: string;
  email: string;
  filters: ReportFilter;
  active: boolean;
  nextRunAt?: string | null;
  lastRunAt?: string | null;
  lastError?: string | null;
};

export type ReportFile = {
  blob: Blob;
  fileName: string;
};

// Informe propio del docente (GET /reports/MENTOR_LOAD): el mentor lo toma el backend del token.
export type MentorLoad = {
  mentorId: string;
  from?: string | null;
  to?: string | null;
  assignedProjects: number;
  sessions: number;
  feedback: number;
  evaluations: number;
};
