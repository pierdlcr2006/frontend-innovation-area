import type { PageResponse } from '@shared/pagination';
import type { UserImportBatch, UserImportRow } from '@domain/entities/userImport';
import type { IUserImportRepository } from '@application/ports/IUserImportRepository';

export class DownloadUserImportTemplate {
  private readonly repository: IUserImportRepository;
  constructor(repository: IUserImportRepository) {
    this.repository = repository;
  }
  execute(): Promise<Blob> {
    return this.repository.downloadTemplate();
  }
}

export class ValidateUserImport {
  private readonly repository: IUserImportRepository;
  constructor(repository: IUserImportRepository) {
    this.repository = repository;
  }
  execute(file: File): Promise<UserImportBatch> {
    return this.repository.validateFile(file);
  }
}

export class GetUserImportBatch {
  private readonly repository: IUserImportRepository;
  constructor(repository: IUserImportRepository) {
    this.repository = repository;
  }
  execute(batchId: string, signal?: AbortSignal): Promise<UserImportBatch> {
    return this.repository.getBatch(batchId, signal);
  }
}

export class ListUserImportRows {
  private readonly repository: IUserImportRepository;
  constructor(repository: IUserImportRepository) {
    this.repository = repository;
  }
  execute(batchId: string, page: number, size: number, signal?: AbortSignal): Promise<PageResponse<UserImportRow>> {
    return this.repository.listRows(batchId, page, size, signal);
  }
}

export class ConfirmUserImport {
  private readonly repository: IUserImportRepository;
  constructor(repository: IUserImportRepository) {
    this.repository = repository;
  }
  execute(batchId: string): Promise<UserImportBatch> {
    return this.repository.confirmImport(batchId);
  }
}
