import type { ICertificateRepository } from '@application/ports/ICertificateRepository';

export class ListCertificates {
  private readonly repository: ICertificateRepository;

  constructor(repository: ICertificateRepository) { this.repository = repository; }

  execute(signal?: AbortSignal) { return this.repository.list(signal); }
}

export class DownloadCertificate {
  private readonly repository: ICertificateRepository;

  constructor(repository: ICertificateRepository) { this.repository = repository; }

  execute(id: string) { return this.repository.download(id); }
}

export class DownloadCertificates {
  private readonly repository: ICertificateRepository;

  constructor(repository: ICertificateRepository) { this.repository = repository; }

  execute() { return this.repository.downloadAll(); }
}
