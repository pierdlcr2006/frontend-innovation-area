import type { IApplicantAccessRepository } from '@application/ports/IApplicantAccessRepository';

export class GetMyApplicantAccess {
  constructor(repository: IApplicantAccessRepository) { this.repo = repository; }
  private readonly repo: IApplicantAccessRepository;
  execute(signal?: AbortSignal) { return this.repo.getMine(signal); }
}

export class RequestApplicantAccess {
  constructor(repository: IApplicantAccessRepository) { this.repo = repository; }
  private readonly repo: IApplicantAccessRepository;
  execute() { return this.repo.request(); }
}

export class ListPendingApplicantAccess {
  constructor(repository: IApplicantAccessRepository) { this.repo = repository; }
  private readonly repo: IApplicantAccessRepository;
  execute(page: number, signal?: AbortSignal) { return this.repo.listPending(page, signal); }
}

export class ApproveApplicantAccess {
  constructor(repository: IApplicantAccessRepository) { this.repo = repository; }
  private readonly repo: IApplicantAccessRepository;
  execute(id: string) { return this.repo.approve(id); }
}

export class RejectApplicantAccess {
  private readonly repo: IApplicantAccessRepository;
  constructor(repository: IApplicantAccessRepository) { this.repo = repository; }
  execute(id: string, reason: string) { return this.repo.reject(id, reason); }
}
