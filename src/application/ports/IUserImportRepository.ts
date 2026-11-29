import type { PageResponse } from '@shared/pagination';
import type { UserImportBatch, UserImportRow } from '@domain/entities/userImport';

export interface IUserImportRepository {
  downloadTemplate(): Promise<Blob>;
  validateFile(file: File): Promise<UserImportBatch>;
  getBatch(batchId: string, signal?: AbortSignal): Promise<UserImportBatch>;
  listRows(batchId: string, page: number, size: number, signal?: AbortSignal): Promise<PageResponse<UserImportRow>>;
  confirmImport(batchId: string): Promise<UserImportBatch>;
}
