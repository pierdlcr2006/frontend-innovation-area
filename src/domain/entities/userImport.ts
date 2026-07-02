export type UserImportBatchStatus =
  | 'VALIDATED'
  | 'PROCESSING'
  | 'COMPLETED'
  | 'COMPLETED_WITH_ERRORS'
  | 'FAILED';

export type UserImportRowStatus = 'VALID' | 'INVALID' | 'CREATED' | 'FAILED' | 'SKIPPED';

export type UserImportBatch = {
  id: string;
  originalFileName: string;
  status: UserImportBatchStatus;
  totalRows: number;
  validRows: number;
  invalidRows: number;
  createdRows: number;
  failedRows: number;
  errorMessage?: string | null;
  createdBy?: string | null;
  confirmedBy?: string | null;
  createdAt?: string | null;
  confirmedAt?: string | null;
  startedAt?: string | null;
  finishedAt?: string | null;
};

export type UserImportRowError = {
  field: string;
  message: string;
};

export type UserImportRow = {
  id: string;
  batchId: string;
  rowNumber: number;
  status: UserImportRowStatus;
  firstName: string;
  lastName: string;
  institutionalEmail: string;
  personalEmail?: string | null;
  dni?: string | null;
  phone?: string | null;
  campusCode?: string | null;
  careerCode?: string | null;
  areaCode?: string | null;
  userType: string;
  requestedStatus?: string | null;
  resolvedProvider?: string | null;
  resolvedStatus?: string | null;
  errors: UserImportRowError[];
  createdUserId?: string | null;
  processedAt?: string | null;
  createdAt?: string | null;
};
